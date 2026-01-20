# Study Planner Frontend (React + Vite + Tailwind)

Clean, modern UI with mobile-responsive pages. Backend wiring will be added later.

## Tech Stack

- React 18 + Vite 5 (JavaScript)
- Tailwind CSS 3
- React Router 6

## Getting Started

```bash
# From the frontend directory
npm install
npm run dev
```

Open http://localhost:5173

## Project Structure

```
frontend/
  ├─ index.html
  ├─ package.json
  ├─ vite.config.js
  ├─ postcss.config.js
  ├─ tailwind.config.js
  └─ src/
      ├─ main.jsx
      ├─ index.css
      ├─ App.jsx
      ├─ samplePlan.js
      ├─ components/
      │   ├─ Loading.jsx
      │   ├─ Error.jsx
      │   └─ DayCard.jsx
      └─ pages/
          ├─ Landing.jsx
          ├─ StudyForm.jsx
          └─ PlanResult.jsx
```

## Pages & Components

- Landing page (hero + features)
- Study plan form (fields + validation)
- Loading state (spinner)
- Error state (message + action)
- Plan result display (day-wise cards)

## Design Notes

- Tailwind utilities for spacing/typography
- `.container` max-w-7xl with responsive padding
- Cards: rounded, subtle shadow, borders
- Buttons: primary and outline variants

## Next Steps

- Wire to backend endpoints
- Form validation & error handling
- Persist plans locally
