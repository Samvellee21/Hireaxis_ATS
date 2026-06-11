from pydantic_settings import BaseSettings
from pydantic import Field
from functools import lru_cache

class Settings(BaseSettings):
    mongodb_url: str = Field(default="mongodb://localhost:27017")
    database_name: str = Field(default="hireaxis_ats")
    secret_key: str = Field(default="dev-secret-change-in-prod")
    access_token_expire_minutes: int = Field(default=480)
    smtp_host: str = Field(default="")
    smtp_port: int = Field(default=587)
    smtp_user: str = Field(default="")
    smtp_pass: str = Field(default="")
    upload_dir: str = Field(default="uploads")
    frontend_url: str = Field(default="http://localhost:5500")

    class Config:
        env_file = ".env"

@lru_cache()
def get_settings():
    return Settings()

settings = get_settings()