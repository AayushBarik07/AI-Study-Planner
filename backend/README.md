# AI Study Planner - Backend API

FastAPI-based backend for AI Study Planner using Pydantic AI and OpenRouter.

## Quick Start

### 1. Install Dependencies

```bash
pip install -r requirements.txt
```

### 2. Configure Environment

```bash
# Copy the example env file
cp .env.example .env

# Edit .env and add your OpenRouter API key
# Get API key from: https://openrouter.ai/
```

### 3. Run the Server

```bash
python main.py
# or
uvicorn main:app --reload
```

The API will be available at `http://localhost:8000`

## File Structure & Purposes

### `main.py` - FastAPI Application

**Purpose**: Entry point and API route definitions

**Key Features**:

- Initializes FastAPI app with documentation
- Configures CORS for frontend communication
- Defines API endpoints:
  - `POST /api/study-plans/generate` - Generate study plan
  - `POST /api/study-plans/regenerate` - Get alternative plan
  - `GET /api/health` - Health check
- Implements error handling and logging
- Handles startup/shutdown events

**Key Functions**:

- `generate_study_plan()` - Main endpoint for plan generation
- `regenerate_study_plan()` - Alternative version endpoint
- `health_check()` - Health status check

---

### `agent.py` - Pydantic AI Agent

**Purpose**: AI reasoning and LLM interaction orchestration

**Key Features**:

- `PlannerAgent` class: Orchestrates Pydantic AI
- Crafts detailed, structured prompts
- Calls OpenRouter API with specified LLM
- Validates responses using Pydantic models
- Handles date calculations and validation
- Error handling with proper logging

**Key Methods**:

- `generate_plan()` - Async method to generate study plan
- `_create_prompt()` - Builds AI prompt from user input
- `_calculate_days_available()` - Computes available study days

**Agent Flow**:

1. Receives `StudyPlanRequest`
2. Creates detailed prompt with context
3. Calls Pydantic AI with OpenRouter model
4. Validates response structure
5. Returns `StudyPlanResponse`

---

### `schemas.py` - Pydantic Models

**Purpose**: Data validation and API documentation

**Key Models**:

| Model               | Purpose                                                       |
| ------------------- | ------------------------------------------------------------- |
| `StudyPlanRequest`  | Validates incoming user requests                              |
| `StudyPlanResponse` | Structures outgoing study plans                               |
| `WeekPlan`          | Week-by-week breakdown                                        |
| `DayPlan`           | Individual day tasks                                          |
| `LearningStyle`     | Enum: visual, reading, hands_on, audio                        |
| `ExperienceLevel`   | Enum: beginner, intermediate, advanced                        |
| `StudyGoal`         | Enum: exam_prep, skill_building, certification, understanding |
| `ErrorResponse`     | Standardized error format                                     |
| `HealthResponse`    | Health check response                                         |

**Features**:

- Field validation with min/max constraints
- Enum types for strict options
- Automatic OpenAPI documentation
- JSON schema examples
- Type hints throughout

---

### `config.py` - Configuration Management

**Purpose**: Environment variable handling and app configuration

**Key Responsibilities**:

- Loads environment variables from `.env` file
- Provides centralized configuration access
- Supports different environments (dev/prod)
- Validates required settings on startup
- Default values for optional settings

**Key Variables**:

- `OPENROUTER_API_KEY` - LLM API authentication
- `OPENROUTER_MODEL` - Model to use (free tier available)
- `ALLOWED_ORIGINS` - CORS allowed domains
- `APP_NAME`, `APP_VERSION` - Application metadata
- `DEBUG`, `ENVIRONMENT` - Environment control
- `LOG_LEVEL` - Logging configuration

---

### `requirements.txt` - Dependencies

**Purpose**: Python package management

**Key Dependencies**:

- `fastapi` - Web framework
- `uvicorn` - ASGI server
- `pydantic` - Data validation
- `pydantic-ai` - AI agent framework
- `python-dotenv` - Environment variable loading
- `httpx` - Async HTTP client
- `requests` - HTTP library

---

## API Endpoints Documentation

### 1. Generate Study Plan

```
POST /api/study-plans/generate
```

**Request Body**:

```json
{
  "subject": "Advanced Mathematics",
  "goal": "exam_prep",
  "experience_level": "intermediate",
  "exam_date": "2026-03-01",
  "daily_study_hours": 3.0,
  "learning_styles": ["visual", "hands_on"],
  "additional_notes": "Focus on calculus and algebra"
}
```

**Response** (200 OK):

```json
{
  "id": "plan_abc123def456",
  "subject": "Advanced Mathematics",
  "goal": "exam_prep",
  "experience_level": "intermediate",
  "total_days": 40,
  "total_study_hours": 120,
  "weeks": [
    {
      "week_number": 1,
      "focus_area": "Fundamentals of Calculus",
      "days": [
        {
          "day_number": 1,
          "topic": "Introduction to Limits",
          "duration_minutes": 180,
          "learning_activity": "Lecture + Practice",
          "resources": ["Khan Academy - Limits", "Textbook Ch. 1"],
          "notes": "Watch videos first, then do practice problems"
        }
      ],
      "milestone": "Complete all limit problems"
    }
  ],
  "tips": [
    "Study in 50-minute focused blocks",
    "Review the previous day's material"
  ],
  "created_at": "2026-01-20T10:30:00"
}
```

**Error Responses**:

- `400` - Invalid input parameters
- `422` - Validation error
- `500` - Server error

### 2. Regenerate Study Plan

```
POST /api/study-plans/regenerate
```

Same request/response as `/generate` but produces different content.

### 3. Health Check

```
GET /api/health
```

**Response**:

```json
{
  "status": "healthy",
  "message": "AI Study Planner Backend is running"
}
```

---

## How It Works

### Data Flow

```
Frontend Request
    ↓
main.py (FastAPI endpoint)
    ↓
schemas.py (Validates input with StudyPlanRequest)
    ↓
agent.py (PlannerAgent)
    ├─ Creates prompt with context
    ├─ Calls agent.run() with Pydantic AI
    └─ Pydantic AI calls OpenRouter API
         ↓
    OpenRouter (LLM Processing)
         ↓
    LLM returns JSON with study plan
         ↓
Pydantic AI validates against StudyPlanResponse
         ↓
agent.py returns validated response
         ↓
main.py returns to frontend (200 OK)
```

### Pydantic AI Integration

- **Agent Definition**: `PlannerAgent` in `agent.py`
- **Model**: OpenRouter with free Llama 2 model
- **Input**: `StudyPlanRequest` structured data
- **Output**: `StudyPlanResponse` validated response
- **Benefits**:
  - Type-safe agent interactions
  - Automatic response validation
  - Clear error handling
  - Structured LLM calls

---

## Configuration & Customization

### Change the AI Model

Edit `.env`:

```
OPENROUTER_MODEL=meta-llama/llama-2-70b-chat:free
```

Available free models on OpenRouter:

- `meta-llama/llama-2-7b-chat:free`
- `mistralai/mistral-7b:free`
- `huggingface/zephyr-7b-beta:free`

### Adjust Timeouts

```env
API_TIMEOUT=60
```

### Enable/Disable Debug Mode

```env
DEBUG=False  # Production
DEBUG=True   # Development
```

### Add More Origins to CORS

```env
ALLOWED_ORIGINS=http://localhost:3000,http://localhost:5173,https://myapp.com
```

---

## Logging

Logs are printed to console with format:

```
2026-01-20 10:30:45 - root - INFO - ✓ CORS enabled for origins: ['http://localhost:5173']
```

### Log Levels

- `DEBUG` - Detailed debugging information
- `INFO` - General informational messages
- `WARNING` - Warning messages
- `ERROR` - Error messages
- `CRITICAL` - Critical errors

---

## Error Handling

All errors follow a standardized format:

**Success Response**:

```json
{
  "id": "plan_...",
  "subject": "...",
  ...
}
```

**Error Response**:

```json
{
  "error": "Invalid input",
  "details": "Subject must be at least 3 characters",
  "code": "INVALID_INPUT"
}
```

---

## Testing the API

### Using cURL

```bash
curl -X POST http://localhost:8000/api/study-plans/generate \
  -H "Content-Type: application/json" \
  -d '{
    "subject": "Python Programming",
    "goal": "skill_building",
    "experience_level": "beginner",
    "exam_date": "2026-02-20",
    "daily_study_hours": 2.5,
    "learning_styles": ["hands_on", "visual"]
  }'
```

### Using Python Requests

```python
import requests

response = requests.post(
    "http://localhost:8000/api/study-plans/generate",
    json={
        "subject": "Python Programming",
        "goal": "skill_building",
        "experience_level": "beginner",
        "exam_date": "2026-02-20",
        "daily_study_hours": 2.5,
        "learning_styles": ["hands_on", "visual"]
    }
)

print(response.json())
```

### Interactive API Docs

- **Swagger UI**: http://localhost:8000/api/docs
- **ReDoc**: http://localhost:8000/api/redoc

---

## Troubleshooting

### "OPENROUTER_API_KEY is not set"

- Ensure `.env` file exists in backend directory
- Add your API key from https://openrouter.ai/
- Restart the server

### CORS Error

- Frontend URL not in `ALLOWED_ORIGINS`
- Add it to `.env`: `ALLOWED_ORIGINS=http://your-frontend-url`
- Restart server

### Slow Response Time

- Free models may have rate limiting
- Consider using a paid model on OpenRouter
- Increase `API_TIMEOUT` in `.env`

### Invalid Study Plan Format

- Check that all required fields are provided
- Verify date format is YYYY-MM-DD
- Check `daily_study_hours` is between 0.5 and 12

---

## Next Steps

1. Set up frontend with React + Vite
2. Connect frontend to these API endpoints
3. Deploy backend to cloud (Vercel, Render, Railway)
4. Add database for persistent plan storage
5. Implement authentication for user profiles

---

## License

This project is for educational purposes.
