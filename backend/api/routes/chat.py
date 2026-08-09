from fastapi import APIRouter, Depends, Request
from fastapi.responses import StreamingResponse
from sqlalchemy.orm import Session
import json
import base64
import io
from pypdf import PdfReader
from backend.core.db import get_db
from backend.models import database, schemas
from backend.services.agent import agent_service
from backend.services.rag import rag_service

router = APIRouter()

@router.post("/")
async def chat_endpoint(request: schemas.ChatRequest, db: Session = Depends(get_db)):
    # Handle PDF data
    extracted_text = ""
    if request.pdf_data:
        try:
            pdf_bytes = base64.b64decode(request.pdf_data)
            pdf_reader = PdfReader(io.BytesIO(pdf_bytes))
            for page in pdf_reader.pages:
                text = page.extract_text()
                if text:
                    extracted_text += text + "\n"
            if extracted_text:
                rag_service.add_document(extracted_text, source="user_upload")
        except Exception as e:
            print(f"Error parsing PDF or adding to RAG: {e}")
            
    final_message = request.message
    if extracted_text:
        final_message = f"[System: User uploaded a document. Use the 'rag' tool to search its contents if needed to answer the user's query.]\n\n[User Message]\n{request.message}"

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
        content=final_message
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
                for line in chunk.split('\n'):
                    line = line.strip()
                    if not line:
                        continue
                    data = json.loads(line)
                    if data.get("type") == "content":
                        content_data = data.get("content", "")
                        if isinstance(content_data, str):
                            full_content += content_data
                        elif isinstance(content_data, list):
                            for part in content_data:
                                if isinstance(part, str):
                                    full_content += part
                                elif isinstance(part, dict):
                                    full_content += part.get("text", part.get("content", ""))
                        elif isinstance(content_data, dict):
                            full_content += content_data.get("text", content_data.get("content", ""))
            except Exception as e:
                # Log error but don't break stream
                print(f"Error accumulating content: {e}")
                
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
