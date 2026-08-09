from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from backend.core.db import get_db
from backend.models import database, schemas

router = APIRouter()

@router.post("/", response_model=schemas.Conversation)
def create_conversation(conv: schemas.ConversationCreate, db: Session = Depends(get_db)):
    db_conv = database.Conversation(title=conv.title)
    db.add(db_conv)
    db.commit()
    db.refresh(db_conv)
    return db_conv

@router.get("/", response_model=List[schemas.Conversation])
def read_conversations(skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    conversations = db.query(database.Conversation).order_by(database.Conversation.created_at.desc()).offset(skip).limit(limit).all()
    return conversations

@router.get("/{conversation_id}", response_model=schemas.ConversationWithMessages)
def read_conversation(conversation_id: int, db: Session = Depends(get_db)):
    conv = db.query(database.Conversation).filter(database.Conversation.id == conversation_id).first()
    if not conv:
        raise HTTPException(status_code=404, detail="Conversation not found")
    return conv

@router.delete("/{conversation_id}")
def delete_conversation(conversation_id: int, db: Session = Depends(get_db)):
    conv = db.query(database.Conversation).filter(database.Conversation.id == conversation_id).first()
    if not conv:
        raise HTTPException(status_code=404, detail="Conversation not found")
    db.delete(conv)
    db.commit()
    return {"message": "Conversation deleted successfully"}
