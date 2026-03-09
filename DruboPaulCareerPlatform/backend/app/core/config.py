from pydantic_settings import BaseSettings, SettingsConfigDict
from typing import Optional, Union, List
from pydantic import field_validator

class Settings(BaseSettings):
    PROJECT_NAME: str = "Drubo Paul Career Platform API"
    API_V1_STR: str = "/api/v1"
    # SECURITY WARNING: keep the secret key used in production secret!
    SECRET_KEY: str = "CHANGEME_SUPER_SECRET"
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60 * 24 * 30  # 30 days
    
    # DB — defaults to SQLite for local dev, use PostgreSQL in production
    DATABASE_URL: str = "sqlite:///./drubo_career.db"

    @property
    def SQLALCHEMY_DATABASE_URI(self) -> str:
        """Fix for postgres:// vs postgresql:// for SQLAlchemy 1.4+"""
        if self.DATABASE_URL.startswith("postgres://"):
            return self.DATABASE_URL.replace("postgres://", "postgresql://", 1)
        return self.DATABASE_URL
    
    # CORS — add production domains via env var
    BACKEND_CORS_ORIGINS: List[str] = ["http://localhost:3000", "http://localhost:3001", "https://drubo-paul-career-platform.vercel.app", "https://paul-career-platform.vercel.app"]
    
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

    # Admin (single admin user for personal platform)
    ADMIN_EMAIL: str = "drubo.paul.research@gmail.com"
    ADMIN_PASSWORD: str = "drubothedon@18208012@"  # Updated per user request

    # Legacy SMTP (Optional fallback)
    SMTP_HOST: Optional[str] = None
    SMTP_PORT: int = 587
    SMTP_USER: Optional[str] = None
    SMTP_PASSWORD: Optional[str] = None
    SMTP_FROM: Optional[str] = None
    FRONTEND_URL: str = "https://drubo-paul-career-platform.vercel.app"
    
    model_config = SettingsConfigDict(env_file=".env", case_sensitive=True, extra="ignore")

settings = Settings()
