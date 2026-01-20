# AI Study Planner - Study Plan Generator

A modern, AI-powered study planning application built with React and FastAPI.

## Features

✨ **AI-Powered Study Plans** - Generate personalized study plans using LLM
📱 **Fully Responsive** - Beautiful UI that works on all devices
📊 **Plan Tracking** - Monitor your progress with status tracking
💾 **Local Storage** - Plans persist in your browser
🎯 **Deadline Management** - Automatic status updates when deadlines pass

# Live Demo : [Study Planner](https://ai-study-planner-six.vercel.app/)
# Video Explanation : [Video](https://www.loom.com/share/2104746d26a946ddb4aa28944fecb1ff)

## Tech Stack

**Frontend:**

- React 18 + Hooks
- Vite 5.4
- Tailwind CSS 3
- React Router 6

**Backend:**

- FastAPI 0.104
- Pydantic AI 0.0.16
- OpenRouter API (Llama 2 7B)
- Python 3.10

## Quick Start

### Frontend

```bash
cd frontend
npm install
npm run dev
# Open http://localhost:5173
```

### Backend

```bash
cd backend
pip install -r requirements.txt
python -m uvicorn main:app --port 8000 --reload
# API available at http://localhost:8000
```

## Environment Setup

### Backend (.env)

```
OPENROUTER_API_KEY=your_api_key_here
OPENROUTER_BASE_URL=https://openrouter.ai/api/v1
OPENROUTER_MODEL=meta-llama/llama-2-7b-chat:free
ALLOWED_ORIGINS=http://localhost:5173,http://localhost:3000
DEBUG=True
ENVIRONMENT=development
```

### Frontend (.env)

```
VITE_API_URL=http://localhost:8000
VITE_USE_MOCK=false
```

## Building for Production

### Frontend

```bash
cd frontend
npm run build
# Output in frontend/dist
```

### Backend

Deployment guide available in [DEPLOYMENT.md](DEPLOYMENT.md)

## Deployment

- **Frontend**: Vercel, Netlify, or GitHub Pages
- **Backend**: Railway, Render, Heroku, or Azure App Service

See [DEPLOYMENT.md](DEPLOYMENT.md) for detailed instructions.

## Project Structure

```
StudyPlanner/
├── frontend/
│   ├── src/
│   │   ├── pages/       # Route pages
│   │   ├── components/  # Reusable components
│   │   ├── services/    # API service
│   │   └── App.jsx      # Main app
│   ├── package.json
│   └── vite.config.js
├── backend/
│   ├── main.py          # FastAPI app
│   ├── agent.py         # LLM orchestration
│   ├── schemas.py       # Pydantic models
│   ├── config.py        # Configuration
│   └── requirements.txt
└── DEPLOYMENT.md        # Deployment guide
```

## Features Explained

### Create Study Plan

- Enter subjects, exam dates, daily hours, and learning style
- AI generates a personalized study schedule
- Automatic fallback to mock data if backend unavailable

### My Plans

- View all your created study plans
- Track status: Pending, Completed, or Deadline Passed
- Mark plans as complete or delete finished plans
- Automatic status updates based on exam dates

### Study Plan View

- See detailed day-by-day breakdown
- Learn weekly focus areas and milestones
- Get study tips tailored to your style
- Track total hours and days remaining

## Future Enhancements

- [ ] User authentication
- [ ] Database persistence
- [ ] Plan history and regeneration
- [ ] PDF export
- [ ] Mobile app
- [ ] Collaborative study groups
- [ ] Analytics dashboard

## License

MIT

## Support

For issues and questions, please open an issue on GitHub.
