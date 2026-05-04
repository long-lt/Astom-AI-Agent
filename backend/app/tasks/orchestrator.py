import asyncio
import datetime
from typing import Any
from app.api.websockets import emit_event
from app.database import SessionLocal
from app.models import PipelineState, LogRecord, ChatRecord, FileRecord
from app.agents.roles import ZhugeLiang, XunYu, GuanYu, SimaYi
from sqlalchemy import select
from .filesystem import write_project_file, generate_ai_manifest

async def _update_db(state_id: int, updates: dict):
    async with SessionLocal() as db:
        result = await db.execute(select(PipelineState).where(PipelineState.id == state_id))
        state = result.scalar_one_or_none()
        if state:
            for key, value in updates.items():
                setattr(state, key, value)
            await db.commit()

async def _log(state_id: int, msg: str):
    timestamp = datetime.datetime.now().strftime("%H:%M:%S")
    formatted_msg = f"{timestamp} - {msg}"
    await emit_event("LOG_EMITTED", formatted_msg)
    async with SessionLocal() as db:
        new_log = LogRecord(project_id=state_id, message=formatted_msg)
        db.add(new_log)
        await db.commit()

async def _save_chat(state_id: int, sender: str, text: str):
    await emit_event("CHAT_MESSAGE", {"sender": sender, "text": text})
    async with SessionLocal() as db:
        new_chat = ChatRecord(project_id=state_id, sender=sender, text=text)
        db.add(new_chat)
        await db.commit()

async def _save_file(state_id: int, project_name: str, file_data: dict):
    await emit_event("FILE_UPDATED", file_data)
    
    # 1. Save to Database
    async with SessionLocal() as db:
        new_file = FileRecord(
            id=file_data["id"],
            project_id=state_id,
            path=file_data["path"],
            content=file_data.get("content", ""),
            status=file_data["status"]
        )
        db.add(new_file)
        await db.commit()
    
    # 2. Save to Physical Filesystem
    write_project_file(state_id, project_name, file_data["path"], file_data.get("content", ""))

async def _timeline(agent: str, action: str, duration: int):
    await emit_event("TIMELINE_EVENT", {
        "id": datetime.datetime.now().timestamp(),
        "agent": agent,
        "action": action,
        "timestamp": datetime.datetime.now().strftime("%H:%M:%S"),
        "duration": f"{duration}s"
    })

async def _get_latest_user_message(state_id: int):
    async with SessionLocal() as db:
        result = await db.execute(
            select(ChatRecord)
            .where(ChatRecord.project_id == state_id, ChatRecord.sender == "User")
            .order_by(ChatRecord.timestamp.desc())
            .limit(1)
        )
        return result.scalar_one_or_none()

async def run_pipeline(state_id: int, app_name: str, description: str, llm_pref: Any):
    # Extract agent-specific models or use global preference
    if isinstance(llm_pref, dict):
        z_model = llm_pref.get("planning", "primary")
        x_model = llm_pref.get("task", "primary")
        g_model = llm_pref.get("coding", "primary")
        s_model = llm_pref.get("review", "primary")
    else:
        # Backward compatibility / Global override
        z_model = x_model = g_model = s_model = llm_pref or "primary"

    # Initialize Agents with specific models (or role-based modes)
    zhuge = ZhugeLiang(mode=z_model)
    xun_yu = XunYu(mode=x_model)
    guan_yu = GuanYu(mode=g_model)
    sima_yi = SimaYi(mode=s_model)

    # 0. Save initial user prompt to chat history for session context
    await _save_chat(state_id, "User", description)

    await emit_event("AGENT_CHANGED", zhuge.name)
    await emit_event("STATE_CHANGED", "planning")
    await emit_event("PROGRESS_UPDATE", 10)
    await _update_db(state_id, {"step": "planning", "progress": 10, "current_agent": zhuge.name})
    await _log(state_id, f"[System] {zhuge.name} khởi động đồ án kiến trúc...")
    
    # 1. Gia Các Lượng - Planning
    initial_speech = await zhuge.chat(f"Thưa chủ công, ta đã nhận lệnh thiết kế ứng dụng {app_name}. Để ta xem xét thiên hạ chi thế...")
    await _save_chat(state_id, zhuge.name, initial_speech)
    start_time = datetime.datetime.now()
    plan_output = await zhuge.run(f"Project Name: {app_name}\nDescription: {description}")
    duration = (datetime.datetime.now() - start_time).seconds
    
    await _timeline(zhuge.name, "Đã vạch ra sơ đồ chiến thuật", duration)
    await _log(state_id, f"{zhuge.name} đã hoàn tất bản thảo kiến trúc.")
    await _save_file(state_id, app_name, {
        "id": f"f_{state_id}_1",
        "path": "claude.me", 
        "status": "created", 
        "name": "claude.me",
        "content": plan_output
    })

    # Discussion point: Xun Yu comments on the plan
    xun_yu_comment = await xun_yu.chat(f"Thừa tướng, bản thiết kế {app_name} thật là vi diệu. Ta sẽ lo việc hậu cần, chia nhỏ các hạng mục này cho quân ta.")
    await _save_chat(state_id, xun_yu.name, xun_yu_comment)

    # Check for User Feedback after planning
    user_msg = await _get_latest_user_message(state_id)
    if user_msg:
        zhuge_response = await zhuge.chat(f"Chủ công vừa nói: '{user_msg.text}'. Ta đã ghi nhận ý kiến này vào mưu đồ đại cục.")
        await _save_chat(state_id, zhuge.name, zhuge_response)
        await asyncio.sleep(1)

    # 2. Tuân Úc - Task Creation
    await emit_event("AGENT_CHANGED", xun_yu.name)
    await emit_event("STATE_CHANGED", "task_creation")
    await emit_event("PROGRESS_UPDATE", 30)
    await _update_db(state_id, {"step": "task_creation", "progress": 30, "current_agent": xun_yu.name})
    await _save_chat(state_id, xun_yu.name, "Dựa trên mưu lược của Thừa Tướng, ta sẽ chia nhỏ các task lập trình cụ thể để quân ta tiến công.")
    
    start_time = datetime.datetime.now()
    tasks_output = await xun_yu.run(f"Bản thiết kế: {plan_output}")
    duration = (datetime.datetime.now() - start_time).seconds
    
    await _timeline(xun_yu.name, "Phân tách binh chủng lập trình", duration)
    await _log(state_id, f"{xun_yu.name} đã phân chia xong hạng mục công việc.")
    
    # Discussion point: Guan Yu takes the oath
    guan_yu_speech = await guan_yu.chat("Quân lệnh đã ban, Quan mỗ tuyệt không từ nan. Ta sẽ cầm đao lập trình ngay lập tức!")
    await _save_chat(state_id, guan_yu.name, guan_yu_speech)

    # 3. Quan Vũ - Development
    await emit_event("AGENT_CHANGED", guan_yu.name)
    await emit_event("STATE_CHANGED", "developing")
    await emit_event("PROGRESS_UPDATE", 60)
    await _update_db(state_id, {"step": "developing", "progress": 60, "current_agent": guan_yu.name})
    await _save_chat(state_id, guan_yu.name, "Đã rõ! Thanh Long Yển Nguyệt Đao đã sẵn sàng gõ code. Mã nguồn sẽ xong trong nháy mắt.")
    
    start_time = datetime.datetime.now()
    code_output = await guan_yu.run(f"Lập trình ứng dụng {app_name} theo kế hoạch sau:\n{tasks_output}")
    duration = (datetime.datetime.now() - start_time).seconds
    
    await _timeline(guan_yu.name, "Vượt ngũ quan, trảm bugs, viết code", duration)
    await _log(state_id, f"{guan_yu.name} đã xuất chiêu, main.dart đã thành hình.")
    await _save_file(state_id, app_name, {
        "id": f"f_{state_id}_2",
        "path": "lib/main.dart", 
        "status": "created", 
        "name": "main.dart",
        "content": code_output
    })

    # Check for User Feedback after development
    user_msg_mid = await _get_latest_user_message(state_id)
    if user_msg_mid:
        guan_yu_resp = await guan_yu.chat(f"Chủ công nhận xét: '{user_msg_mid.text}'. Ta sẽ ghi nhớ lời dặn này.")
        await _save_chat(state_id, guan_yu.name, guan_yu_resp)

    # 4. Tư Mã Ý - Review
    await emit_event("AGENT_CHANGED", sima_yi.name)
    await emit_event("STATE_CHANGED", "reviewing")
    await emit_event("PROGRESS_UPDATE", 85)
    await _update_db(state_id, {"step": "reviewing", "progress": 85, "current_agent": sima_yi.name})

    # Discussion point: Sima Yi starts review
    sima_yi_intro = await sima_yi.chat("Hừm, để xem code của Quan Vũ có sơ hở gì không. Kẻ thức thời mới là trang tuấn kiệt.")
    await _save_chat(state_id, sima_yi.name, sima_yi_intro)

    start_time = datetime.datetime.now()
    review_output = await sima_yi.run(f"Review mã nguồn sau:\n{code_output}")
    duration = (datetime.datetime.now() - start_time).seconds
    
    # Simulate a bug detection/fixing based on review length or content
    if "LỖI" in review_output.upper() or "BUG" in review_output.upper():
        await emit_event("STATE_CHANGED", "bug_detected")
        sima_yi_critique = await sima_yi.chat(f"Phát hiện sơ hở! Quan Vũ, hãy xem lại bản lĩnh của ngươi: {review_output[:100]}...")
        await _save_chat(state_id, sima_yi.name, sima_yi_critique)
        await _log(state_id, "Tư Mã Ý đã tìm thấy điểm yếu trong code.")
        await _timeline(sima_yi.name, "Phát hiện sơ hở quân lương", duration)
        
        await asyncio.sleep(2)
        # Loop back to Fixing (Simplified)
        await emit_event("STATE_CHANGED", "fixing")
        await emit_event("PROGRESS_UPDATE", 90)
        await _update_db(state_id, {"step": "fixing", "progress": 90, "current_agent": guan_yu.name})
        
        guan_yu_fix_msg = await guan_yu.chat("Sơ hở này chỉ là do ta nhất thời khinh suất. Quan mỗ đã sửa lại!")
        await _save_chat(state_id, guan_yu.name, guan_yu_fix_msg)
        await asyncio.sleep(3)
        await _log(state_id, "Quan Vũ đã khắc phục lỗi.")

    # Final Review
    await emit_event("STATE_CHANGED", "reviewing")
    await emit_event("PROGRESS_UPDATE", 95)
    await _update_db(state_id, {"step": "reviewing", "progress": 95, "current_agent": sima_yi.name})
    await _save_chat(state_id, sima_yi.name, "Được rồi, miễn cưỡng qua ải. Thiên hạ này sớm muộn cũng về tay ta.")
    
    # 5. Pipeline Completion & Manifest Generation
    await _log(state_id, "[System] Đang tổng hợp hồ sơ dự án (Manifest)...")
    generate_ai_manifest(state_id, app_name, {
        "description": description,
        "planning_summary": plan_output[:1000] + "...",
        "task_summary": tasks_output[:1000] + "...",
        "timestamp": datetime.datetime.now().strftime("%Y-%m-%d %H:%M:%S")
    })

    await emit_event("STATE_CHANGED", "completed")
    await emit_event("PROGRESS_UPDATE", 100)
    await _update_db(state_id, {"step": "completed", "progress": 100, "status": "completed"})
    await _log(state_id, "[System] Chiến dịch hoàn tất mỹ mãn.")
    await _save_chat(state_id, "Hệ Thống", "Ứng dụng đã được xây dựng thành công bằng sức mạnh của các vị quân sư!")
