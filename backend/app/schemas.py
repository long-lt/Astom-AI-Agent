import datetime
from pydantic import BaseModel
from typing import List, Optional, Any

class PipelineStartRequest(BaseModel):
    app_name: str
    description: str
    llm_preference: Optional[Any] = "gemini-pro"

class ChatMessage(BaseModel):
    sender: str
    text: str

class ProjectResponse(BaseModel):
    id: int
    project_name: str
    project_description: str
    status: str
    step: str
    progress: int
    created_at: datetime.datetime

    class Config:
        from_attributes = True

class ProjectList(BaseModel):
    projects: List[ProjectResponse]

class LogEntry(BaseModel):
    message: str
    timestamp: datetime.datetime
    class Config:
        from_attributes = True

class ChatEntry(BaseModel):
    sender: str
    text: str
    timestamp: datetime.datetime
    class Config:
        from_attributes = True

class FileEntry(BaseModel):
    id: str
    path: str
    content: str
    status: str
    class Config:
        from_attributes = True

class ProjectDetailResponse(BaseModel):
    id: int
    project_name: str
    project_description: str
    status: str
    step: str
    progress: int
    agent_models: Optional[Any] = None
    logs: List[LogEntry]
    chat: List[ChatEntry]
    files: List[FileEntry]
