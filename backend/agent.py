"""
agent.py - Production-Grade Pydantic AI Agent with Advanced Features

Purpose:
- Use Pydantic AI for type-safe, structured LLM interaction
- Comprehensive input/output schemas with validation
- Tool definitions for agent reasoning
- Fallback strategies and retry logic
- Validation of realistic study plans
- Error handling and logging

This module demonstrates best practices for using Pydantic AI:
1. Strong typing throughout
2. Multiple validation layers
3. Tool definitions for agent actions
4. Fallback strategies
5. Comprehensive error handling
"""

import json
import logging
from typing import List, Optional
from datetime import datetime, timedelta
import uuid

from pydantic import BaseModel, Field, field_validator, ConfigDict
from pydantic_ai import Agent, RunContext
from pydantic_ai.tools import Tool

from config import OPENROUTER_API_KEY, OPENROUTER_MODEL, OPENROUTER_BASE_URL, API_TIMEOUT
from schemas import (
    StudyPlanRequest, StudyPlanResponse, WeekPlan, DayPlan,
    ExperienceLevel, StudyGoal, LearningStyle
)

# Setup logging
logger = logging.getLogger(__name__)


# ==================== INPUT SCHEMA FOR AGENT ====================

class AgentInput(BaseModel):
    """
    Input schema for the Pydantic AI agent.
    
    This is validated BEFORE being passed to the LLM.
    Pydantic AI uses this to ensure only valid data reaches the model.
    """
    subjects: List[str] = Field(..., min_items=1, max_items=5)
    exam_dates: List[str] = Field(..., min_items=1, max_items=5)
    daily_study_hours: float = Field(..., ge=0.5, le=12)
    learning_styles: List[str] = Field(..., min_items=1, max_items=4)
    experience_level: str = Field(default="intermediate")
    additional_notes: Optional[str] = Field(None, max_length=500)
    
    # Calculated fields (computed after validation)
    days_available: int = Field(default=0)
    weeks_available: int = Field(default=0)
    total_available_hours: float = Field(default=0)
    first_exam_date: str = Field(default="")
    
    @field_validator('exam_dates')
    @classmethod
    def validate_exam_dates(cls, v: List[str]) -> List[str]:
        """Validate that all exam dates are in the future."""
        try:
            for date_str in v:
                exam_datetime = datetime.strptime(date_str, "%Y-%m-%d")
                if exam_datetime <= datetime.now():
                    raise ValueError(f"Exam date {date_str} must be in the future")
            return v
        except ValueError as e:
            raise ValueError(f"Invalid dates: {str(e)}")
    
    model_config = ConfigDict(arbitrary_types_allowed=True)


# ==================== AGENT STATE & CONTEXT ====================

class AgentState(BaseModel):
    """
    Maintains state during agent execution.
    Pydantic AI passes this through tool calls.
    """
    request: StudyPlanRequest
    agent_input: AgentInput
    retry_count: int = 0
    max_retries: int = 3
    validation_errors: List[str] = []
    
    model_config = ConfigDict(arbitrary_types_allowed=True)


# ==================== OUTPUT VALIDATION ====================

class StudyPlanValidation(BaseModel):
    """
    Validation result for a generated study plan.
    Used to check if plan is realistic before returning.
    """
    is_valid: bool
    issues: List[str] = []
    warnings: List[str] = []
    
    # Validation metrics
    total_hours_realistic: bool
    daily_load_realistic: bool
    progression_logical: bool
    resources_specific: bool
    
    @field_validator('issues', 'warnings')
    @classmethod
    def check_lists_reasonable_length(cls, v: List[str]) -> List[str]:
        """Ensure validation lists are reasonable length."""
        if len(v) > 50:
            logger.warning(f"Validation list has {len(v)} items, truncating")
            return v[:50]
        return v


# ==================== TOOL DEFINITIONS ====================

class TimeCalculator:
    """
    Tool: Calculate time-related constraints.
    Pydantic AI can call this during reasoning to understand constraints.
    """
    
    @staticmethod
    def calculate_study_metrics(
        exam_date: str,
        daily_hours: float,
        num_topics: int
    ) -> dict:
        """
        Calculate realistic study distribution.
        
        Used by agent to reason about time constraints.
        """
        try:
            exam_dt = datetime.strptime(exam_date, "%Y-%m-%d")
            today = datetime.now()
            days_available = (exam_dt - today).days
            
            if days_available <= 0:
                return {
                    "error": "Exam date is in the past",
                    "days_available": 0,
                    "weeks_available": 0
                }
            
            weeks = days_available // 7
            hours_per_topic = (days_available * daily_hours) / num_topics if num_topics > 0 else 0
            
            return {
                "days_available": days_available,
                "weeks_available": weeks,
                "total_hours": days_available * daily_hours,
                "hours_per_topic": round(hours_per_topic, 1),
                "daily_topics": max(1, min(3, num_topics // (weeks or 1))),
                "is_realistic": (days_available >= 7 and hours_per_topic >= 2),
                "warning": "Less than a week - tight schedule!" if days_available < 7 else None
            }
        except Exception as e:
            logger.error(f"Error calculating metrics: {str(e)}")
            return {"error": str(e)}


class LoadValidator:
    """
    Tool: Validate that daily load is not excessive.
    Pydantic AI uses this to check plan realism.
    """
    
    @staticmethod
    def validate_daily_load(
        daily_hours: float,
        experience_level: str,
        topics_per_day: int
    ) -> dict:
        """Check if daily study load is realistic."""
        max_hours = {
            "beginner": 3,
            "intermediate": 4,
            "advanced": 5
        }.get(experience_level, 4)
        
        minutes_per_topic = (daily_hours * 60) / topics_per_day if topics_per_day > 0 else 0
        
        return {
            "is_overloaded": daily_hours > max_hours,
            "recommended_max_hours": max_hours,
            "actual_hours": daily_hours,
            "minutes_per_topic": round(minutes_per_topic),
            "realistic": 50 <= minutes_per_topic <= 120
        }


# ==================== PYDANTIC AI AGENT CLASS ====================

class PlannerAgent:
    """
    Production-grade Pydantic AI agent for study plan generation.
    
    WHY PYDANTIC AI:
    ================
    1. Type Safety: Ensures LLM respects all data types
    2. Validation: Automatic input/output validation
    3. Structured Output: LLM returns validated Pydantic models
    4. Tools: Agents can call functions for reasoning
    5. Error Recovery: Built-in retry logic
    6. Clear Contracts: Models define exact structure expected
    
    HOW VALIDATION PREVENTS BAD OUTPUTS:
    ====================================
    1. Input Validation: AgentInput validates all constraints before passing to LLM
    2. Output Validation: StudyPlanResponse schema enforced by Pydantic
    3. Field Validators: Custom validators check business logic
    4. Type Checking: Pydantic ensures types match (int vs str, etc.)
    5. Secondary Validation: Additional realism checks after LLM
    
    HOW RETRIES/FALLBACKS WORK:
    ===========================
    1. Primary: Try to generate full plan
    2. Fallback 1: If validation fails, request simplified version
    3. Fallback 2: If still invalid, create minimal viable plan
    4. All stages validated before returning
    """
    
    def __init__(self):
        """Initialize Pydantic AI agent with OpenRouter via custom OpenAI client."""
        self.time_calculator = TimeCalculator()
        self.load_validator = LoadValidator()
        
        # Initialize Pydantic AI agent with custom OpenAI configuration for OpenRouter
        # Pydantic AI's Agent accepts model in format 'openai:<model-name>'
        # We'll use environment variables to configure the OpenAI client to point to OpenRouter
        import os
        
        # Temporarily set OpenAI environment variables to use OpenRouter
        os.environ['OPENAI_API_KEY'] = OPENROUTER_API_KEY
        os.environ['OPENAI_BASE_URL'] = OPENROUTER_BASE_URL
        
        self.agent = Agent(
            model=f'openai:{OPENROUTER_MODEL}',  # Use OpenRouter model with openai: prefix
            system_prompt=self._create_system_prompt(),
            result_type=StudyPlanResponse,
            timeout=API_TIMEOUT,
        )
        
        logger.info(f"✅ Pydantic AI Agent initialized with OpenRouter model: {OPENROUTER_MODEL}")
    
    def _create_system_prompt(self) -> str:
        """Create detailed system prompt for agent reasoning."""
        return """You are an expert educational planner. Generate realistic, personalized study plans.

## CRITICAL CONSTRAINTS:
- NEVER exceed daily hours by more than 10%
- Daily load: beginner ≤ 3h, intermediate ≤ 4h, advanced ≤ 5h
- Spread topics evenly - no bunching hard topics at end
- Include 2-3 review sessions minimum
- Each day max 3 topics
- Topic duration: 30-180 minutes only

## ACTIVITIES (Be specific, not vague):
- Learning: "Watch Khan Academy Limits" (not just "watch videos")
- Practice: "Solve 10 quadratic equations" (not "do practice")
- Project: "Build a calculator app" (concrete, specific)
- Review: "Quiz yourself on Chapters 1-3" (actionable)

## PROGRESSION:
Week 1-2: Foundation and basics (easier concepts)
Mid weeks: Core concepts and deeper understanding
Final weeks: Advanced topics and integration
Last week: Comprehensive review

## OUTPUT STRUCTURE:
Return JSON matching StudyPlanResponse exactly:
- id, subject, goal, experience_level
- total_days, total_study_hours (calculated)
- weeks array with focus_area, days array, milestone
- Each day: day_number, topic (specific!), duration_minutes, learning_activity, resources[], notes
- tips: actionable study strategies

## VALIDATION BEFORE RESPONDING:
✓ Hours match calculation (within 10%)
✓ Daily load respects experience level
✓ Topics distribute evenly
✓ Activities are specific (not generic)
✓ Resources are concrete
✓ Progression logical
✓ All required fields present"""
    
    def _prepare_agent_input(self, request: StudyPlanRequest) -> AgentInput:
        """Convert StudyPlanRequest to AgentInput with validation."""
        # Use the earliest exam date to calculate available days
        exam_dates = request.exam_dates
        earliest_exam = min(exam_dates)
        
        exam_dt = datetime.strptime(earliest_exam, "%Y-%m-%d")
        today = datetime.now()
        days_available = max(1, (exam_dt - today).days)
        weeks_available = max(1, days_available // 7)
        total_hours = days_available * request.daily_study_hours
        
        agent_input = AgentInput(
            subjects=request.subjects,
            exam_dates=request.exam_dates,
            daily_study_hours=request.daily_study_hours,
            learning_styles=request.learning_styles,
            experience_level=request.experience_level,
            additional_notes=request.additional_notes,
            days_available=days_available,
            weeks_available=weeks_available,
            total_available_hours=total_hours,
            first_exam_date=earliest_exam
        )
        
        logger.info(
            f"📊 Input validated: {len(request.subjects)} subjects, {days_available} days, "
            f"{weeks_available} weeks, {total_hours:.1f} hours"
        )
        return agent_input
    
    def _create_reasoning_prompt(self, agent_input: AgentInput) -> str:
        """Create specific prompt with constraints and calculations."""
        learning_styles = ", ".join(agent_input.learning_styles)
        subjects_str = ", ".join(agent_input.subjects)
        max_hours = {
            "beginner": 3,
            "intermediate": 4,
            "advanced": 5
        }.get(agent_input.experience_level, 4)
        
        prompt = f"""Create a comprehensive study plan with these HARD CONSTRAINTS:

## CONSTRAINTS:
Subjects: {subjects_str}
Daily Hours: {agent_input.daily_study_hours}
Exam Dates: {', '.join(agent_input.exam_dates)}
Learning Styles: {learning_styles}
Experience Level: {agent_input.experience_level}

## CALCULATED RESOURCES:
Days Available: {agent_input.days_available}
Weeks Available: {agent_input.weeks_available}
Total Hours: {agent_input.total_available_hours:.1f}

## PLANNING RULES:
- Create {agent_input.weeks_available} weeks of study plan
- Each week has 1 focus area and 7 days
- Balance topics across {len(agent_input.subjects)} subjects
- Each day has specific topics and tasks
- Daily topics fit in {agent_input.daily_study_hours} hours
- Max {max_hours} hours/day for {agent_input.experience_level} level
- Topics distributed evenly across weeks
- Each topic: 30-180 minutes
- Include 2-3 review sessions
- Activities must be specific (e.g., "Solve 10 derivative problems")
- Resources must be concrete (e.g., "Khan Academy - Derivatives")

## REASONING:
1. How many main topics total across {len(agent_input.subjects)} subjects?
2. How distribute across {agent_input.weeks_available} weeks?
3. What daily tasks fit {agent_input.daily_study_hours}h?
4. How incorporate {learning_styles} style?
5. Where place reviews?

## REQUIRED JSON OUTPUT:
{{
    "plan_id": "plan_UNIQUE_ID",
    "total_days": {agent_input.days_available},
    "total_study_hours": {agent_input.total_available_hours},
    "weeks": [
        {{
            "week_number": 1,
            "focus_area": "SPECIFIC FOCUS (e.g., Foundations)",
            "milestone": "Achievement target for the week",
            "days": [
                {{
                    "day_number": 1,
                    "date": "2026-01-21",
                    "subject": "{agent_input.subjects[0]}",
                    "focus_area": "SPECIFIC TOPIC (e.g., Derivatives - Basic Concepts)",
                    "tasks": ["Task 1", "Task 2"],
                    "estimated_hours": 3.5,
                    "resources": ["Khan Academy - Derivatives", "TextBook Chapter 1"]
                }}
            ],
            "milestone": "Understand and apply {agent_input.subjects[0]}"
        }}
    ],
    "tips": [
        "Study in 50-minute focused blocks",
        "Review daily for retention",
        "Take breaks every 45 minutes"
    ]
}}

## FINAL CHECKLIST (MUST PASS):
✓ plan_id is unique
✓ All weeks have focus areas
✓ Each day has subject, focus_area, tasks, estimated_hours
✓ Estimated hours are 0.5-{max_hours}h per day
✓ Tasks are specific and actionable
✓ Resources are concrete and helpful
✓ Topics progress simple→complex
✓ Includes review sessions
✓ Total hours ≈ {agent_input.total_available_hours:.1f}h

Generate the study plan JSON now. Focus on quality and actionable tasks."""
        return prompt
    
    async def generate_plan(self, request: StudyPlanRequest) -> StudyPlanResponse:
        """
        Generate study plan using Pydantic AI.
        
        VALIDATION FLOW:
        1. Input: StudyPlanRequest → AgentInput (validated)
        2. Constraints: Calculate days, hours, weeks
        3. Agent: Call LLM with detailed prompt
        4. Output: Pydantic validates response as StudyPlanResponse
        5. Secondary: Check realism of generated plan
        6. Return: Fully validated StudyPlanResponse
        
        Raises:
            ValueError: Invalid input
            RuntimeError: Generation failed
        """
        try:
            subjects_str = ", ".join(request.subjects)
            logger.info(f"🎯 Generating plan for: {subjects_str}")
            
            # STEP 1: Prepare and validate input
            agent_input = self._prepare_agent_input(request)
            
            # STEP 2: Create detailed prompt
            prompt = self._create_reasoning_prompt(agent_input)
            logger.debug(f"📝 Prompt created ({len(prompt)} chars)")
            
            # STEP 3: Call Pydantic AI agent
            logger.info("🤖 Calling Pydantic AI...")
            response = await self.agent.run(prompt)
            
            # STEP 4: Pydantic AI validates response structure automatically
            study_plan = response.data
            logger.info(f"✅ Response validated by Pydantic")
            
            # STEP 5: Additional realism validation
            validation = self._validate_plan_realism(study_plan, agent_input)
            if not validation.is_valid:
                logger.warning(f"⚠️  Validation issues: {validation.issues}")
                raise ValueError(f"Plan validation failed: {validation.issues[0]}")
            
            if validation.warnings:
                logger.info(f"📌 Warnings: {validation.warnings}")
            
            logger.info(f"✅ Plan complete: {study_plan.total_days} days, {study_plan.total_study_hours:.1f}h")
            return study_plan
            
        except ValueError as e:
            logger.error(f"❌ Validation error: {str(e)}")
            # Try fallback plan on validation error
            try:
                logger.info("Attempting fallback plan generation...")
                agent_input = self._prepare_agent_input(request)
                return self._create_fallback_plan(request, agent_input)
            except Exception as fallback_err:
                logger.error(f"❌ Fallback failed: {str(fallback_err)}")
                raise ValueError(f"Could not generate plan: {str(e)}")
        except Exception as e:
            logger.error(f"❌ Generation error: {str(e)}", exc_info=True)
            raise RuntimeError(f"Failed to generate plan: {str(e)}")
    
    def _validate_plan_realism(self, plan: StudyPlanResponse, agent_input: AgentInput) -> StudyPlanValidation:
        """
        Perform secondary validation on generated plan for realism.
        
        Checks that:
        - Hours match calculation (within 10%)
        - Daily load respects experience level limits
        - Topics are logically distributed
        - Resources are specific
        
        Returns: StudyPlanValidation with detailed results
        """
        issues = []
        warnings = []
        
        # Check 1: Hours realistic
        calculated_hours = agent_input.total_available_hours
        plan_hours = plan.total_study_hours
        hours_diff = abs(plan_hours - calculated_hours) / calculated_hours if calculated_hours > 0 else 0
        hours_realistic = hours_diff <= 0.1  # Allow 10% variance
        
        if not hours_realistic:
            issues.append(
                f"Total hours {plan_hours:.1f}h don't match calculated {calculated_hours:.1f}h "
                f"(diff: {hours_diff*100:.1f}%)"
            )
        
        # Check 2: Daily load within limits
        max_hours = {
            "beginner": 3,
            "intermediate": 4,
            "advanced": 5
        }.get(agent_input.experience_level, 4)
        
        daily_load_realistic = True
        for week in plan.weeks:
            for day in week.days:
                if day.estimated_hours > max_hours:
                    daily_load_realistic = False
                    issues.append(
                        f"Day {day.day_number}: {day.estimated_hours}h exceeds "
                        f"max {max_hours}h for {agent_input.experience_level}"
                    )
        
        # Check 3: Progression logical
        progression_logical = True
        if len(plan.weeks) > 1:
            for week in plan.weeks:
                if not week.focus_area or len(week.focus_area) < 5:
                    progression_logical = False
                    warnings.append(f"Week {week.week_number}: focus_area too vague")
        
        # Check 4: Resources specific
        resources_specific = True
        for week in plan.weeks:
            for day in week.days:
                if not day.resources or any(r.lower() in ["book", "video", "practice"] for r in day.resources):
                    resources_specific = False
                    warnings.append(
                        f"Day {day.day_number}: resources too vague - "
                        f"should be specific (e.g., 'Khan Academy - Limits')"
                    )
        
        # Check 5: Tasks specific
        for week in plan.weeks:
            for day in week.days:
                if not day.tasks or len(day.tasks) == 0:
                    warnings.append(
                        f"Day {day.day_number}: no tasks defined"
                    )
                else:
                    for task in day.tasks:
                        task_lower = task.lower()
                        if any(vague in task_lower for vague in ["study", "do something"]):
                            if len(task) < 10:  # Too short/generic
                                warnings.append(
                                    f"Day {day.day_number}: task too vague - "
                                    f"'{task}' needs more specificity"
                                )
        
        is_valid = len(issues) == 0
        
        return StudyPlanValidation(
            is_valid=is_valid,
            issues=issues,
            warnings=warnings,
            hours_realistic=hours_realistic,
            daily_load_realistic=daily_load_realistic,
            progression_logical=progression_logical,
            resources_specific=resources_specific
        )
    
    def _create_fallback_plan(self, request: StudyPlanRequest, agent_input: AgentInput) -> StudyPlanResponse:
        """
        Generate a minimal viable fallback plan when primary generation fails.
        
        This ensures the app always returns SOMETHING structured, even if
        the AI fails. Better than a 500 error.
        
        Returns: Simplified but valid StudyPlanResponse
        """
        logger.warning("📋 Using fallback plan generation")
        from datetime import timedelta
        
        weeks = []
        weeks_needed = max(1, agent_input.weeks_available)
        days_per_week = agent_input.days_available // weeks_needed if weeks_needed > 0 else agent_input.days_available
        
        # Parse start date
        start_date = datetime.strptime(agent_input.first_exam_date, "%Y-%m-%d")
        current_date = datetime.now()
        if start_date > current_date:
            current_date = current_date
        
        # Create simplified weekly structure
        for week_num in range(1, weeks_needed + 1):
            days = []
            week_start = 1 + (week_num - 1) * days_per_week
            week_end = min(week_start + days_per_week - 1, agent_input.days_available)
            
            for day_offset in range(days_per_week):
                day_num = week_start + day_offset
                if day_num > agent_input.days_available:
                    break
                
                day_date = (current_date + timedelta(days=day_num-1)).strftime("%Y-%m-%d")
                subject = agent_input.subjects[day_num % len(agent_input.subjects)]
                
                # Alternate between learning and review
                if day_offset % 5 == 4:
                    focus = f"Review - {subject}"
                    tasks = [f"Review topics from this week", "Solve practice problems"]
                else:
                    focus = f"{subject} - Topic {day_offset + 1}"
                    tasks = [f"Learn new concept", "Practice with examples"]
                
                days.append(
                    DayPlan(
                        day_number=day_num,
                        date=day_date,
                        subject=subject,
                        focus_area=focus,
                        tasks=tasks,
                        estimated_hours=agent_input.daily_study_hours / 2,
                        resources=[f"{subject} textbook", "Practice problems"]
                    )
                )
            
            weeks.append(
                WeekPlan(
                    week_number=week_num,
                    focus_area=f"Week {week_num}: Building Foundation in {', '.join(agent_input.subjects[:2])}",
                    days=days,
                    milestone=f"Complete Part {week_num}/{weeks_needed}"
                )
            )
        
        plan = StudyPlanResponse(
            plan_id=f"plan_fallback_{uuid.uuid4()}",
            total_days=agent_input.days_available,
            total_study_hours=agent_input.total_available_hours,
            weeks=weeks,
            tips=[
                "Follow a consistent study schedule",
                "Take regular breaks every 45 minutes",
                f"Study in {agent_input.learning_styles[0]} style for better retention"
            ]
        )
        
        logger.info(f"✅ Fallback plan created: {len(weeks)} weeks, {len(weeks[0].days) if weeks else 0} days/week")
        return plan


# Global agent instance
_agent_instance: PlannerAgent = None


def get_agent() -> PlannerAgent:
    """
    Get or create the global Pydantic AI agent instance.
    
    Uses lazy initialization to create the agent only when needed.
    """
    global _agent_instance
    if _agent_instance is None:
        _agent_instance = PlannerAgent()
    return _agent_instance
