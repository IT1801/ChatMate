from pydantic_settings import BaseSettings, SettingsConfigDict
from typing import Optional
from pathlib import Path

# Resolve env file at module level (prefer repo-root `.env`, then `backend/.env`)
base_dir = Path(__file__).resolve().parent.parent  # backend/
repo_root = base_dir.parent
_env_candidates = [repo_root / ".env", base_dir / ".env"]
_env_file = None
for _p in _env_candidates:
    if _p.exists():
        _env_file = str(_p)
        break
if _env_file is None:
    _env_file = ".env"


class Settings(BaseSettings):
    PROJECT_NAME: str = "ChatMate API"
    VERSION: str = "0.1.0"
    API_V1_STR: str = "/api"
    
    # Database
    DATABASE_URL: str = "sqlite:///./chatmate.db"
    
    # LLM Settings
    GEMINI_API_KEY: Optional[str] = None
    GEMINI_MODEL: str = "gemini-3.1-flash-lite"

    model_config = SettingsConfigDict(env_file=_env_file, case_sensitive=True, extra="ignore")


settings = Settings()
