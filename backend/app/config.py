import os
from dotenv import load_dotenv

load_dotenv()

class Config:
    SECRET_KEY          = os.getenv("SECRET_KEY", "dev-secret")
    JWT_SECRET_KEY      = os.getenv("JWT_SECRET_KEY", "dev-jwt-secret")
    SQLALCHEMY_DATABASE_URI = os.getenv("DATABASE_URL", "sqlite:///database.db")
    SQLALCHEMY_TRACK_MODIFICATIONS = False
    
    # Flask routing
    STRICT_SLASHES = False
    TRAP_HTTP_EXCEPTIONS = False
    PROPAGATE_EXCEPTIONS = True

    # MPESA
    MPESA_CONSUMER_KEY    = os.getenv("MPESA_CONSUMER_KEY")
    MPESA_CONSUMER_SECRET = os.getenv("MPESA_CONSUMER_SECRET")
    MPESA_SHORTCODE       = os.getenv("MPESA_SHORTCODE", "174379")
    MPESA_PASSKEY         = os.getenv("MPESA_PASSKEY")
    MPESA_CALLBACK_URL    = os.getenv("MPESA_CALLBACK_URL")
    MPESA_ENV             = os.getenv("MPESA_ENV", "sandbox")