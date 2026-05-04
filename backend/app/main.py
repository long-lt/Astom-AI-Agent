from fastapi import FastAPI, BackgroundTasks, Depends, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import select, delete
from typing import Optional, Dict
from sqlalchemy.ext.asyncio import AsyncSession
from .database import engine, Base, get_db
from .api import websockets
from .api.websockets import emit_event
from .schemas import PipelineStartRequest, ProjectList, ProjectResponse, ProjectDetailResponse
from .models import PipelineState, LogRecord, ChatRecord, FileRecord, Task
from .tasks.orchestrator import run_pipeline
from .llm.ollama_client import ollama
from .llm.mimo_client import mimo
import psutil

app = FastAPI(title="Toot AI Agent API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(websockets.router)

@app.on_event("startup")
async def startup():
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)

@app.get("/api/projects", response_model=ProjectList)
async def get_projects(db=Depends(get_db)):
    result = await db.execute(select(PipelineState).order_by(PipelineState.created_at.desc()))
    projects = result.scalars().all()
    return {"projects": projects}

@app.get("/api/projects/{project_id}", response_model=ProjectDetailResponse)
async def get_project_details(project_id: int, db=Depends(get_db)):
    result = await db.execute(select(PipelineState).where(PipelineState.id == project_id))
    state = result.scalar_one_or_none()
    if not state:
        raise HTTPException(status_code=404, detail="Project not found")
    
    result = await db.execute(select(LogRecord).where(LogRecord.project_id == project_id).order_by(LogRecord.timestamp.asc()))
    logs = result.scalars().all()

    result = await db.execute(select(ChatRecord).where(ChatRecord.project_id == project_id).order_by(ChatRecord.timestamp.asc()))
    chat = result.scalars().all()

    result = await db.execute(select(FileRecord).where(FileRecord.project_id == project_id))
    files = result.scalars().all()

    return {
        "id": state.id,
        "project_name": state.project_name,
        "project_description": state.project_description,
        "status": state.status,
        "step": state.step,
        "progress": state.progress,
        "agent_models": state.agent_models,
        "logs": logs,
        "chat": chat,
        "files": files
    }

@app.post("/api/pipeline/start")
async def start_pipeline(req: PipelineStartRequest, background_tasks: BackgroundTasks, db=Depends(get_db)):
    # Create new project session in DB
    new_state = PipelineState(
        project_name=req.app_name,
        project_description=req.description,
        status="running",
        step="planning",
        progress=0
    )
    db.add(new_state)
    await db.commit()
    await db.refresh(new_state)
    project_id = new_state.id

    # Notify UI to refresh sidebar
    background_tasks.add_task(emit_event, "HISTORY_UPDATED", {"id": project_id})
    
    # Save Model Selection
    new_state.agent_models = req.llm_preference
    await db.commit()

    # Start Agent Pipeline
    background_tasks.add_task(run_pipeline, project_id, req.app_name, req.description, req.llm_preference)
    
    return {"message": "Pipeline initiated", "id": project_id}

@app.delete("/api/projects/{project_id}")
async def delete_project(project_id: int, background_tasks: BackgroundTasks, db=Depends(get_db)):
    # Verify existence
    result = await db.execute(select(PipelineState).where(PipelineState.id == project_id))
    state = result.scalar_one_or_none()
    if not state:
        raise HTTPException(status_code=404, detail="Project not found")

    # Delete all associated data
    await db.execute(delete(LogRecord).where(LogRecord.project_id == project_id))
    await db.execute(delete(ChatRecord).where(ChatRecord.project_id == project_id))
    await db.execute(delete(FileRecord).where(FileRecord.project_id == project_id))
    await db.execute(delete(Task).where(Task.project_id == project_id))
    await db.delete(state)
    
    await db.commit()

    # Notify UI to refresh sidebar
    background_tasks.add_task(emit_event, "HISTORY_UPDATED", {"id": project_id, "action": "deleted"})
    
    return {"message": "Project deleted successfully"}

async def handle_user_message(text: str, project_id: Optional[int] = None):
    """
    Handles interactive chat between user and AI agents as freelancers (unrestricted).
    """
    from .database import SessionLocal
    from .models import ChatRecord, PipelineState
    from .llm.gateway import gateway
    from sqlalchemy import select
    import random
    import asyncio

    if not project_id:
        return

    # 1. Save User Message
    async with SessionLocal() as db:
        user_chat = ChatRecord(project_id=project_id, sender="User", text=text)
        db.add(user_chat)
        await db.commit()
    
    # 2. Re-broadcast to other clients
    await emit_event("CHAT_MESSAGE", {"sender": "User", "text": text})

    # 3. Get Project State & Model Config
    async with SessionLocal() as db:
        result = await db.execute(select(PipelineState).where(PipelineState.id == project_id))
        state = result.scalar_one_or_none()
        if not state:
            return
        
        current_agent = state.current_agent or "Gia Các Lượng"
        agent_models = state.agent_models or {}

    # Define all available agents and their role mapping
    agents_map = {
        "Gia Các Lượng": "planning",
        "Tuân Úc": "task",
        "Quan Vũ": "coding",
        "Tư Mã Ý": "review"
    }

    async def get_agent_response(agent_name, role_key, prompt_context):
        # Resolve model for this specific agent from saved config
        # Use provider:model format if it's already a composite string
        model_id = agent_models.get(role_key, "primary")
        system_prompt = f"Bạn là {agent_name}, một thành viên trong nhóm phát triển dự án {state.project_name}. Hãy trò chuyện như một freelancer tự do, không gò bó."
        response = await gateway.generate_for_role(role_key, model_id, prompt_context, system_prompt)
        
        # Save & Broadcast
        async with SessionLocal() as db:
            chat_rec = ChatRecord(project_id=project_id, sender=agent_name, text=response)
            db.add(chat_rec)
            await db.commit()
        await emit_event("CHAT_MESSAGE", {"sender": agent_name, "text": response})
        return response

    # 4. Primary Responder (Current Agent)
    primary_role = agents_map.get(current_agent, "planning")
    primary_prompt = f"Người dùng (Chủ công) nói: {text}\nHãy phản hồi với tư cách là người đang trực tiếp xử lý công việc hiện tại."
    await get_agent_response(current_agent, primary_role, primary_prompt)

    # 5. Freelancer Participation (Other agents chiming in)
    other_agents = [name for name in agents_map.keys() if name != current_agent]
    # Randomly pick 1-2 freelancers to participate
    participants = random.sample(other_agents, random.randint(1, 2))
    
    for participant in participants:
        await asyncio.sleep(1) # Small delay for realism
        role_key = agents_map[participant]
        p_prompt = f"Trong cuộc hội thoại về dự án {state.project_name}, Người dùng nói: '{text}'. {current_agent} đã trả lời trước đó. Bạn hãy cho ý kiến hoặc nhận xét thêm với tư cách là {participant}."
        await get_agent_response(participant, role_key, p_prompt)

@app.patch("/api/projects/{project_id}/models")
async def update_project_models(project_id: int, models: Dict[str, str], db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(PipelineState).where(PipelineState.id == project_id))
    state = result.scalar_one_or_none()
    if not state:
        raise HTTPException(status_code=404, detail="Project not found")
    
    # Update only the agent_models field
    state.agent_models = models
    await db.commit()
    return {"status": "ok", "agent_models": state.agent_models}

@app.get("/api/models")
async def get_available_models():
    # 1. Beeknoee Models (Strict Enforcement)
    # This calls BeeknoeeClient.get_models() which already filters by whitelist
    beek_models = await mimo.get_models()
    beek_models_formatted = [
        {"id": f"beeknoee:{m['id']}", "name": m['name'], "provider": "beeknoee"} 
        for m in beek_models
    ]
    
    return {
        "models": beek_models_formatted
    }

@app.get("/api/system/stats")
async def get_system_stats():
    # Use a small interval for more accurate Mac CPU reporting
    cpu_percent = psutil.cpu_percent(interval=0.1)
    memory = psutil.virtual_memory()
    return {
        "cpu": cpu_percent,
        "ram": {
            "used": round(memory.used / (1024**3), 1),
            "total": round(memory.total / (1024**3), 1),
            "percent": memory.percent
        }
    }
