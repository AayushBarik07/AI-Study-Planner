"""
schemas.py - Pydantic models for request/response validation.

Purpose:
- Define the structure of incoming requests (StudyPlanRequest)
- Define the structure of outgoing responses (StudyPlanResponse, Day, Week)
- Validate and serialize data automatically
- Provide clear API documentation via OpenAPI
"""

from pydantic import BaseModel, Field
from typing import List, Optional
from datetime import datetime
from enum import Enum


class LearningStyle(str, Enum):
    """User's preferred learning style."""
    VISUAL = "visual"
    READING = "reading"
    HANDS_ON = "hands_on"
    AUDIO = "audio"


class ExperienceLevel(str, Enum):
    """User's current knowledge/experience level."""
    BEGINNER = "beginner"
    INTERMEDIATE = "intermediate"
    ADVANCED = "advanced"


class StudyGoal(str, Enum):
    """User's primary study goal."""
    EXAM_PREP = "exam_prep"
    SKILL_BUILDING = "skill_building"
    CERTIFICATION = "certification"
    UNDERSTANDING = "understanding"


class StudyPlanRequest(BaseModel):
    """
    Request model for generating a study plan.
    
    Attributes:
        subjects: List of subjects or courses to study
        exam_dates: List of exam dates for each subject (format: YYYY-MM-DD)
        daily_study_hours: Hours available to study per day (0.5-12)
        learning_styles: Preferred learning methods
        experience_level: Current knowledge level (optional, will be estimated from inputs)
        additional_notes: Any extra requirements or preferences
    """
    subjects: List[str] = Field(..., min_items=1, description="List of subjects to study")
    exam_dates: List[str] = Field(..., min_items=1, description="List of exam dates (YYYY-MM-DD)")
    daily_study_hours: float = Field(..., ge=0.5, le=12, description="Daily study hours available")
    learning_styles: List[str] = Field(..., min_items=1, description="Preferred learning styles")
    experience_level: str = Field(default="intermediate", description="Current knowledge level")
    additional_notes: Optional[str] = Field(None, max_length=500, description="Additional requirements")

    class Config:
        json_schema_extra = {
            "example": {
                "subjects": ["Calculus", "Physics"],
                "exam_dates": ["2026-02-15", "2026-03-01"],
                "daily_study_hours": 3.5,
                "learning_styles": ["visual", "practice"],
                "experience_level": "intermediate",
                "additional_notes": "Focus on integration and mechanics"
            }
        }


class DayPlan(BaseModel):
    """
    Represents a single day's study plan.
    
    Attributes:
        day_number: Which day in the study plan (1-based)
        date: The date for this day (YYYY-MM-DD)
        subject: Subject for this day
        focus_area: Main focus/topic for this day
        tasks: List of specific tasks or topics to cover
        estimated_hours: How long to study this day
        resources: Suggested resources or materials
    """
    day_number: int = Field(..., ge=1, description="Day number in the plan")
    date: str = Field(..., description="Date for this day (YYYY-MM-DD)")
    subject: str = Field(..., description="Subject for this day")
    focus_area: str = Field(..., description="Main focus/topic")
    tasks: List[str] = Field(..., description="Specific tasks or topics to cover")
    estimated_hours: float = Field(..., ge=0.5, description="Estimated study hours")
    resources: List[str] = Field(default_factory=list, description="Suggested resources")


class WeekPlan(BaseModel):
    """
    Represents a week's study plan.
    
    Attributes:
        week_number: Which week in the plan
        focus_area: The main focus for this week
        days: List of daily plans for this week
        milestone: A checkpoint or achievement target
    """
    week_number: int = Field(..., ge=1, description="Week number in the plan")
    focus_area: str = Field(..., description="Main focus for the week")
    days: List[DayPlan] = Field(..., description="Daily plans")
    milestone: Optional[str] = Field(None, description="Weekly checkpoint or achievement")


class StudyPlanResponse(BaseModel):
    """
    Response model for a generated study plan.
    
    Attributes:
        plan_id: Unique identifier for this plan
        total_days: Total number of days in the plan
        total_study_hours: Total hours across all days
        weeks: List of weekly plans
        tips: Study tips and strategies
    """
    plan_id: str = Field(..., description="Unique plan identifier")
    total_days: int = Field(..., description="Total days in plan")
    total_study_hours: float = Field(..., description="Total hours to study")
    weeks: List[WeekPlan] = Field(..., description="Weekly breakdown")
    tips: List[str] = Field(default_factory=list, description="Study tips and strategies")

    class Config:
        json_schema_extra = {
            "example": {
                "plan_id": "550e8400-e29b-41d4-a716-446655440000",
                "total_days": 26,
                "total_study_hours": 91.0,
                "weeks": [
                    {
                        "week_number": 1,
                        "focus_area": "Fundamentals and Foundations",
                        "milestone": "Complete Chapter 1-2 of core material",
                        "days": [
                            {
                                "day_number": 1,
                                "date": "2026-01-21",
                                "subject": "Calculus",
                                "focus_area": "Derivatives - Basic Concepts",
                                "tasks": ["Review derivative definition", "Solve 10 practice problems"],
                                "estimated_hours": 3.5,
                                "resources": ["Khan Academy: Derivatives"]
                            }
                        ]
                    }
                ],
                "tips": ["Take breaks every 45 minutes", "Review yesterday's material each morning"]
            }
        }


class ErrorResponse(BaseModel):
    """Response model for errors."""
    error: str = Field(..., description="Error message")
    details: Optional[str] = Field(None, description="Additional error details")
    code: str = Field(..., description="Error code")


class HealthResponse(BaseModel):
    """Response model for health check."""
    status: str = Field(..., description="Health status")
    message: str = Field(..., description="Status message")
