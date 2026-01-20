"""
config.py - Environment and configuration settings for the AI Study Planner backend.

Purpose:
- Load environment variables from .env file
- Provide centralized configuration access
- Handle default values for missing environment variables
- Support different environments (dev, prod)
"""

import os
from dotenv import load_dotenv

# Load environment variables from .env file
load_dotenv()

# OpenRouter API Configuration
OPENROUTER_API_KEY = os.getenv("OPENROUTER_API_KEY", "")
OPENROUTER_BASE_URL = os.getenv("OPENROUTER_BASE_URL", "https://openrouter.ai/api/v1")
OPENROUTER_MODEL = os.getenv("OPENROUTER_MODEL", "meta-llama/llama-2-7b-chat:free")

# Application Configuration
APP_NAME = "AI Study Planner Backend"
APP_VERSION = "1.0.0"
DEBUG = os.getenv("DEBUG", "True").lower() == "true"
ENVIRONMENT = os.getenv("ENVIRONMENT", "development")

# CORS Configuration
ALLOWED_ORIGINS = os.getenv("ALLOWED_ORIGINS", "http://localhost:5173,http://localhost:3000").split(",")

# API Configuration
API_TIMEOUT = int(os.getenv("API_TIMEOUT", "30"))

# Logging Configuration
LOG_LEVEL = os.getenv("LOG_LEVEL", "INFO")

# Validation
if not OPENROUTER_API_KEY:
    raise ValueError("⚠️  OPENROUTER_API_KEY is not set. Please set it in your .env file.")
