from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from backend.core.config import settings
from backend.core.db import engine, Base
# Ensure models are imported so they register with SQLAlchemy's Base
from backend.models import database as _models

# Create database tables
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title=settings.PROJECT_NAME,
    version=settings.VERSION,
)

# Set up CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], # For development
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
def read_root():
    return {"message": "Welcome to ChatMate API"}

from backend.api.routes import chat, conversations, tools_mcp

app.include_router(chat.router, prefix=f"{settings.API_V1_STR}/chat", tags=["chat"])
app.include_router(conversations.router, prefix=f"{settings.API_V1_STR}/conversations", tags=["conversations"])
app.include_router(tools_mcp.router_tools, prefix=f"{settings.API_V1_STR}/tools", tags=["tools"])
app.include_router(tools_mcp.router_mcp, prefix=f"{settings.API_V1_STR}/mcp", tags=["mcp"])

