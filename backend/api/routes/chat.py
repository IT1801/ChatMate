from fastapi import APIRouter, Depends, Request
from fastapi.responses import StreamingResponse
from sqlalchemy.orm import Session
import json
from backend.core.db import get_db
from backend.models import database, schemas
from backend.services.agent import agent_service

router = APIRouter()

@router.post("/")
async def chat_endpoint(request: schemas.ChatRequest, db: Session = Depends(get_db)):
    # Create conversation if not provided
    if not request.conversation_id:
        conv = database.Conversation(title=request.message[:50] + "...")
        db.add(conv)
        db.commit()
        db.refresh(conv)
        conv_id = conv.id
    else:
        conv_id = request.conversation_id
        
    # Save user message
    user_msg = database.Message(
        conversation_id=conv_id,
        role="user",
        content=request.message
    )
    db.add(user_msg)
    db.commit()
    
    # Get conversation history
    history = db.query(database.Message).filter(database.Message.conversation_id == conv_id).order_by(database.Message.created_at.asc()).all()
    messages_dict = [{"role": m.role, "content": m.content} for m in history]

    async def generate():
        # First send the conversation id so client knows it
        yield json.dumps({"type": "meta", "conversation_id": conv_id}) + "\n"
        
        full_content = ""
        async for chunk in await agent_service.get_chat_response(messages_dict, stream=request.stream):
            yield chunk
            # Accumulate content to save to DB (simplified for now, ignores tool calls)
            try:
                data = json.loads(chunk.strip())
                if data.get("type") == "content":
                    full_content += data.get("content", "")
            except:
                pass
                
        # Save assistant message
        if full_content:
            # We do this asynchronously but SQLAlchemy sync needs care, in a real prod app we'd use async sqlalchemy
            # For simplicity in this demo, we'll open a new sync session or just use the existing one if thread-safe enough
            assistant_msg = database.Message(
                conversation_id=conv_id,
                role="assistant",
                content=full_content
            )
            db.add(assistant_msg)
            db.commit()

    return StreamingResponse(generate(), media_type="application/x-ndjson")
