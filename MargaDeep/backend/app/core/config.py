from pydantic_settings import BaseSettings, SettingsConfigDict
from typing import Optional, Union, List
from pydantic import field_validator

class Settings(BaseSettings):
    PROJECT_NAME: str = "MargaDeep API"
    API_V1_STR: str = "/api/v1"
    # SECURITY WARNING: keep the secret key used in production secret!
    SECRET_KEY: str
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60 * 24 * 30  # 30 days
    
    # DB — defaults to SQLite for local dev, use PostgreSQL in production
    DATABASE_URL: str = "sqlite:///./career_tracker.db"
    
    # CORS — add production domains via env var
    BACKEND_CORS_ORIGINS: List[str] = ["http://localhost:3000", "https://margadeep.com", "https://www.margadeep.com"]
    
    @field_validator("BACKEND_CORS_ORIGINS", mode="before")
    @classmethod
    def assemble_cors_origins(cls, v: Union[str, List[str]]) -> Union[List[str], str]:
        if isinstance(v, str) and not v.startswith("["):
            return [i.strip() for i in v.split(",")]
        elif isinstance(v, (list, str)):
            return v
        raise ValueError(v)
    
    # Optional Services
    REDIS_URL: Optional[str] = None
    TELEGRAM_BOT_TOKEN: Optional[str] = None
    
    # Email (Resend)
    RESEND_API_KEY: Optional[str] = None
    
    # WhatsApp Business API (Meta Cloud API)
    WHATSAPP_PHONE_NUMBER_ID: Optional[str] = None
    WHATSAPP_ACCESS_TOKEN: Optional[str] = None

    # Super Admin (only this user can promote/demote other admins)
    SUPER_ADMIN_EMAIL: str = "drubo.paul.research@gmail.com"

    # Legacy SMTP (Optional fallback)
    SMTP_HOST: Optional[str] = None
    SMTP_PORT: int = 587
    SMTP_USER: Optional[str] = None
    SMTP_PASSWORD: Optional[str] = None
    SMTP_FROM: Optional[str] = None  # e.g. "MargaDeep <noreply@margadeep.com>"
    FRONTEND_URL: str = "http://localhost:3000"
    
    model_config = SettingsConfigDict(env_file=".env", case_sensitive=True, extra="ignore")

settings = Settings()
