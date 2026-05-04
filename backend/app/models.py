from sqlalchemy import Column, Integer, String, Text, DateTime, JSON
from sqlalchemy.sql import func
from .database import Base

class PipelineState(Base):
    __tablename__ = "pipeline_states"
    id = Column(Integer, primary_key=True, index=True)
    current_agent = Column(String, default="Gia Các Lượng")
    step = Column(String, default="planning")
    progress = Column(Integer, default=0)
    loop_count = Column(Integer, default=0)
    status = Column(String, default="idle")
    project_name = Column(String, default="")
    project_description = Column(String, default="")
    agent_models = Column(JSON, nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

class Task(Base):
    __tablename__ = "tasks"
    id = Column(String, primary_key=True, index=True)
    project_id = Column(Integer, index=True)
    title = Column(String)
    description = Column(Text)
    status = Column(String, default="pending")  # pending, in_progress, done
    dependencies = Column(JSON, default=list)

class FileRecord(Base):
    __tablename__ = "file_records"
    id = Column(String, primary_key=True, index=True)
    project_id = Column(Integer, index=True)
    path = Column(String, index=True)
    content = Column(Text)
    old_content = Column(Text, nullable=True)
    version = Column(Integer, default=1)
    status = Column(String, default="created")  # created, updated

class LogRecord(Base):
    __tablename__ = "log_records"
    id = Column(Integer, primary_key=True, index=True)
    project_id = Column(Integer, index=True)
    message = Column(Text)
    timestamp = Column(DateTime(timezone=True), server_default=func.now())

class ChatRecord(Base):
    __tablename__ = "chat_records"
    id = Column(Integer, primary_key=True, index=True)
    project_id = Column(Integer, index=True)
    sender = Column(String)
    text = Column(Text)
    timestamp = Column(DateTime(timezone=True), server_default=func.now())
