from fastapi import APIRouter, WebSocket, WebSocketDisconnect
from typing import List
import json
import asyncio

router = APIRouter()

class ConnectionManager:
    def __init__(self):
        self.active_connections: List[WebSocket] = []

    async def connect(self, websocket: WebSocket):
        await websocket.accept()
        self.active_connections.append(websocket)

    def disconnect(self, websocket: WebSocket):
        self.active_connections.remove(websocket)

    async def broadcast(self, message: dict):
        text_data = json.dumps(message)
        for connection in self.active_connections:
            try:
                await connection.send_text(text_data)
            except Exception:
                pass

manager = ConnectionManager()

@router.websocket("/ws/pipeline")
async def websocket_endpoint(websocket: WebSocket):
    await manager.connect(websocket)
    try:
        while True:
            data = await websocket.receive_text()
            message = json.loads(data)
            
            # Handle user chat messages
            if message.get("type") == "USER_CHAT":
                payload = message.get("payload", {})
                print(f"WS: Received USER_CHAT for project {payload.get('project_id')}: {payload.get('text')[:20]}...")
                # Import here to avoid circular dependencies
                from app.main import handle_user_message
                try:
                    await handle_user_message(payload.get("text"), payload.get("project_id"))
                except Exception as e:
                    print(f"WS: Error handling user message: {e}")
                    import traceback
                    traceback.print_exc()
                
    except WebSocketDisconnect:
        manager.disconnect(websocket)
    except Exception as e:
        print(f"WS Error: {e}")
        manager.disconnect(websocket)

async def emit_event(event_type: str, payload: dict):
    """
    Called by backend services to broadcast pipeline updates to UI.
    event_type: STATE_CHANGED, LOG_EMITTED, TASK_COMPLETED, FILE_UPDATED, CHAT_MESSAGE
    """
    await manager.broadcast({
        "type": event_type,
        "payload": payload
    })
