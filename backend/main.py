"""
main.py - FastAPI application entry point for AI Study Planner backend.

Purpose:
- Initialize FastAPI application
- Configure CORS for frontend communication
- Define API endpoints (routes)
- Handle health checks
- Implement error handling and logging
- Serve API documentation

Routes:
- POST /api/study-plans/generate - Generate a new study plan
- POST /api/study-plans/regenerate - Generate alternative plan (same input)
- GET /api/health - Health check endpoint
"""

import logging
import uuid
from datetime import datetime
from fastapi import FastAPI, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

import config
from schemas import (
    StudyPlanRequest, StudyPlanResponse, ErrorResponse, HealthResponse
)
from agent import get_agent

# Configure logging
logging.basicConfig(
    level=config.LOG_LEVEL,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

# Initialize FastAPI application
app = FastAPI(
    title=config.APP_NAME,
    version=config.APP_VERSION,
    description="AI-powered study plan generator using Pydantic AI and OpenRouter",
    docs_url="/api/docs",
    redoc_url="/api/redoc",
    openapi_url="/api/openapi.json"
)

# Configure CORS (Cross-Origin Resource Sharing)
# This allows the frontend to communicate with the backend
app.add_middleware(
    CORSMiddleware,
    allow_origins=config.ALLOWED_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

logger.info(f"✓ CORS enabled for origins: {config.ALLOWED_ORIGINS}")


# ==================== HEALTH CHECK ====================

@app.get(
    "/api/health",
    response_model=HealthResponse,
    tags=["Health"],
    summary="Health check endpoint"
)
async def health_check():
    """
    Check if the API is running and healthy.
    
    Returns:
        HealthResponse with status and message
    """
    return HealthResponse(
        status="healthy",
        message=f"{config.APP_NAME} is running"
    )


# ==================== STUDY PLAN GENERATION ====================

@app.post(
    "/api/study-plans/generate",
    response_model=StudyPlanResponse,
    status_code=status.HTTP_200_OK,
    tags=["Study Plans"],
    summary="Generate a new study plan",
    responses={
        200: {"description": "Study plan generated successfully"},
        400: {"description": "Invalid request parameters", "model": ErrorResponse},
        422: {"description": "Validation error", "model": ErrorResponse},
        500: {"description": "Server error", "model": ErrorResponse},
    }
)
async def generate_study_plan(request: StudyPlanRequest):
    """
    Generate a personalized study plan based on user requirements.
    
    **Request Body:**
    - `subject`: The subject or course to study
    - `goal`: The primary study goal (exam_prep, skill_building, etc.)
    - `experience_level`: Current knowledge level
    - `exam_date`: Target completion date (YYYY-MM-DD format)
    - `daily_study_hours`: Hours available per day (0.5 - 12)
    - `learning_styles`: List of preferred learning styles
    - `additional_notes`: Optional extra requirements
    
    **Returns:**
    - A structured StudyPlanResponse with week-by-week breakdown
    
    **Errors:**
    - 400: Invalid input parameters
    - 422: Validation failed
    - 500: AI generation error
    
    **Example:**
    ```
    POST /api/study-plans/generate
    {
        "subject": "Advanced Mathematics",
        "goal": "exam_prep",
        "experience_level": "intermediate",
        "exam_date": "2026-03-01",
        "daily_study_hours": 3.0,
        "learning_styles": ["visual", "hands_on"],
        "additional_notes": "Focus on calculus"
    }
    """
    try:
        subjects_str = ", ".join(request.subjects)
        logger.info(f"📝 Generating study plan for: {subjects_str}")
        
        # Get the AI agent
        agent = get_agent()
        
        # Generate the study plan
        study_plan = await agent.generate_plan(request)
        
        # plan_id is already set by agent, just log it
        logger.info(f"✓ Study plan generated with ID: {study_plan.plan_id}")
        return study_plan
        
    except ValueError as e:
        logger.warning(f"⚠️  Validation error: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail={
                "error": "Invalid input",
                "details": str(e),
                "code": "INVALID_INPUT"
            }
        )
    except RuntimeError as e:
        logger.error(f"❌ API error: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail={
                "error": "Failed to generate study plan",
                "details": str(e),
                "code": "GENERATION_ERROR"
            }
        )
    except Exception as e:
        logger.error(f"❌ Unexpected error: {str(e)}", exc_info=True)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail={
                "error": "Internal server error",
                "details": "An unexpected error occurred",
                "code": "INTERNAL_ERROR"
            }
        )


@app.post(
    "/api/study-plans/regenerate",
    response_model=StudyPlanResponse,
    status_code=status.HTTP_200_OK,
    tags=["Study Plans"],
    summary="Generate alternative study plan (same parameters)",
)
async def regenerate_study_plan(request: StudyPlanRequest):
    """
    Generate an alternative study plan with the same parameters.
    
    This endpoint works identically to /generate but is used when the user
    wants a different version of the plan without changing their requirements.
    
    Same request/response format as /generate endpoint.
    """
    # Regenerate is functionally identical to generate
    # The AI model will create a different plan due to its non-deterministic nature
    return await generate_study_plan(request)


# ==================== ALIAS ENDPOINTS (Requested Paths) ====================

@app.post(
    "/generate-plan",
    response_model=StudyPlanResponse,
    status_code=status.HTTP_200_OK,
    tags=["Study Plans"],
    summary="Generate a new study plan (alias)",
    responses={
        200: {"description": "Study plan generated successfully"},
        400: {"description": "Invalid request parameters", "model": ErrorResponse},
        422: {"description": "Validation error", "model": ErrorResponse},
        500: {"description": "Server error", "model": ErrorResponse},
    }
)
async def generate_plan_alias(request: StudyPlanRequest):
    """
    Alias for /api/study-plans/generate.
    Validates input via Pydantic, calls the agent, returns clean JSON.
    """
    return await generate_study_plan(request)


@app.get(
    "/health",
    response_model=HealthResponse,
    tags=["Health"],
    summary="Health check endpoint (alias)"
)
async def health_check_alias():
    """
    Alias for /api/health.
    """
    return await health_check()


# ==================== ERROR HANDLERS ====================

@app.exception_handler(HTTPException)
async def http_exception_handler(request, exc):
    """Handle HTTP exceptions with proper formatting."""
    return JSONResponse(
        status_code=exc.status_code,
        content=exc.detail if isinstance(exc.detail, dict) else {"error": exc.detail, "code": "HTTP_ERROR"}
    )


@app.exception_handler(Exception)
async def general_exception_handler(request, exc):
    """Handle unexpected exceptions."""
    logger.error(f"Unhandled exception: {str(exc)}", exc_info=True)
    return JSONResponse(
        status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
        content={
            "error": "Internal server error",
            "details": "An unexpected error occurred",
            "code": "INTERNAL_ERROR"
        }
    )


# ==================== ROOT ENDPOINT ====================

@app.get(
    "/",
    tags=["Info"],
    summary="API information"
)
async def root():
    """Get basic API information."""
    return {
        "name": config.APP_NAME,
        "version": config.APP_VERSION,
        "environment": config.ENVIRONMENT,
        "docs_url": "/api/docs",
        "health_url": "/api/health"
    }


# ==================== STARTUP/SHUTDOWN ====================

@app.on_event("startup")
async def startup_event():
    """Initialize resources on startup."""
    logger.info(f"🚀 Starting {config.APP_NAME} v{config.APP_VERSION}")
    logger.info(f"Environment: {config.ENVIRONMENT}")
    logger.info(f"Model: {config.OPENROUTER_MODEL}")
    logger.info("✓ Application started successfully")


@app.on_event("shutdown")
async def shutdown_event():
    """Clean up resources on shutdown."""
    logger.info("🛑 Shutting down application")


# ==================== RUN SERVER ====================

if __name__ == "__main__":
    import uvicorn
    
    uvicorn.run(
        "main:app",
        host="0.0.0.0",
        port=8000,
        reload=config.DEBUG,
        log_level=config.LOG_LEVEL.lower()
    )
