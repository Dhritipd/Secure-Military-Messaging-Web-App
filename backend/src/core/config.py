import os
from pydantic_settings import BaseSettings

class Settings(BaseSettings):
    PROJECT_NAME: str = "StealthACK Backend"
    SECRET_KEY: str = os.getenv("SECRET_KEY", "super-secret-default-key-stealthack")
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60 * 24 * 7 # 7 days
    
    # Database
    POSTGRES_USER: str = os.getenv("POSTGRES_USER", "stealthuser")
    POSTGRES_PASSWORD: str = os.getenv("POSTGRES_PASSWORD", "stealthpassword")
    POSTGRES_DB: str = os.getenv("POSTGRES_DB", "stealthack")
    POSTGRES_HOST: str = os.getenv("POSTGRES_HOST", "localhost")
    POSTGRES_PORT: str = os.getenv("POSTGRES_PORT", "5432")

    @property
    def DATABASE_URL(self) -> str:
        return "sqlite+aiosqlite:///./stealthack.db"
        
    class Config:
        env_file = ".env"

settings = Settings()
