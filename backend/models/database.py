from sqlalchemy import Column, Integer, String, Text, DateTime, ForeignKey, Boolean
from sqlalchemy.sql import func
from sqlalchemy.orm import relationship
from backend.core.db import Base

class Conversation(Base):
    __tablename__ = "conversations"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String, index=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
    
    messages = relationship("Message", back_populates="conversation", cascade="all, delete-orphan")

class Message(Base):
    __tablename__ = "messages"

    id = Column(Integer, primary_key=True, index=True)
    conversation_id = Column(Integer, ForeignKey("conversations.id"))
    role = Column(String, index=True) # "user", "assistant", "system", "tool"
    content = Column(Text)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    
    # Optional fields for tool calls/mcp
    tool_call_id = Column(String, nullable=True)
    tool_name = Column(String, nullable=True)
    
    conversation = relationship("Conversation", back_populates="messages")
