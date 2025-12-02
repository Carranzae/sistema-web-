from pydantic_settings import BaseSettings
from typing import Optional

class Settings(BaseSettings):
    # App
    APP_NAME: str = "Vehicular Platform"
    APP_VERSION: str = "1.0.0"
    DEBUG: bool = False
    ENVIRONMENT: str = "development"
    
    # Database
    DATABASE_URL: str = "postgresql://vehicular_user:vehicular_pass_2024@localhost:5432/vehicular_platform"
    SQLALCHEMY_ECHO: bool = False
    
    # MongoDB
    MONGODB_URL: str = "mongodb://vehicular:vehicular_pass_2024@localhost:27017/vehicular_logs"
    MONGODB_DB_NAME: str = "vehicular_logs"
    
    # Redis
    REDIS_URL: str = "redis://:vehicular_redis_2024@localhost:6379"
    REDIS_CACHE_TTL: int = 3600
    
    # Security
    SECRET_KEY: str = "your_secret_key_change_in_production"
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 30
    REFRESH_TOKEN_EXPIRE_DAYS: int = 7
    
    # CORS
    CORS_ORIGINS: list = ["http://localhost:3000", "http://localhost:8000"]
    
    # AWS S3
    AWS_ACCESS_KEY_ID: str = ""
    AWS_SECRET_ACCESS_KEY: str = ""
    AWS_S3_REGION_NAME: str = "us-east-1"
    AWS_S3_BUCKET_NAME: str = "vehicular-platform"
    
    # External APIs
    RENIEC_API_URL: str = "https://api.reniec.pe"
    RENIEC_API_KEY: str = ""
    
    SUNAT_API_URL: str = "https://api.sunat.gob.pe"
    SUNAT_API_KEY: str = ""
    
    MTC_API_URL: str = "https://api.mtc.gob.pe"
    MTC_API_KEY: str = ""
    
    # Email
    SMTP_SERVER: str = "smtp.gmail.com"
    SMTP_PORT: int = 587
    SMTP_USER: str = ""
    SMTP_PASSWORD: str = ""
    
    # WhatsApp Business API
    WHATSAPP_API_URL: str = "https://graph.instagram.com/v18.0"
    WHATSAPP_API_KEY: str = ""
    WHATSAPP_BUSINESS_ACCOUNT_ID: str = ""
    
    # Stripe
    STRIPE_API_KEY: str = ""
    STRIPE_WEBHOOK_SECRET: str = ""
    
    # MercadoPago
    MERCADOPAGO_ACCESS_TOKEN: str = ""
    
    # Mapbox
    MAPBOX_ACCESS_TOKEN: str = ""
    
    # Google OAuth
    GOOGLE_CLIENT_ID: str = ""
    GOOGLE_CLIENT_SECRET: str = ""
    
    # Admin Master Key
    ADMIN_MASTER_KEY: str = "MASTER_KEY_VEHICULAR_2024"
    
    class Config:
        env_file = ".env"
        case_sensitive = True

settings = Settings()
