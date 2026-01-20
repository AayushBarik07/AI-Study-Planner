/**
 * API Service for Study Planner Backend
 * 
 * Handles all communication with the FastAPI backend.
 * Converts frontend form data to backend API format and vice versa.
 */

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';
const USE_MOCK_DATA = import.meta.env.VITE_USE_MOCK === 'true';

class APIError extends Error {
  constructor(message, status, details) {
    super(message);
    this.status = status;
    this.details = details;
  }
}

/**
 * Generate mock study plan based on input data
 */
function generateMockPlan(formData) {
  const subjects = formData.subjects.filter(s => s.name && s.exam_date);
  const primarySubject = subjects[0];
  const totalDays = Math.ceil(
    (new Date(primarySubject.exam_date) - new Date()) / (1000 * 60 * 60 * 24)
  );
  const weeksCount = Math.max(1, Math.floor(totalDays / 7));
  const totalHours = totalDays * formData.dailyHours;

  const weeks = [];
  for (let w = 1; w <= weeksCount; w++) {
    const daysInWeek = w === weeksCount ? totalDays - (w - 1) * 7 : 7;
    const days = [];
    
    for (let d = 1; d <= Math.min(daysInWeek, 7); d++) {
      const dayNumber = (w - 1) * 7 + d;
      const date = new Date();
      date.setDate(date.getDate() + dayNumber);
      
      // Generate varied content based on day and week
      const topicVariations = [
        'Introduction and Fundamentals',
        'Core Principles',
        'Advanced Concepts',
        'Practical Applications',
        'Problem Solving Techniques',
        'Review and Practice',
        'Weekly Assessment'
      ];
      
      const taskVariations = [
        [
          `Study ${primarySubject.name} fundamentals - Day ${d}`,
          `Complete ${Math.floor(formData.dailyHours * 3)} practice exercises`,
          `Watch video lectures on today's topic`,
          `Create flashcards for key concepts`
        ],
        [
          `Review ${primarySubject.name} Week ${w} material`,
          `Solve ${Math.floor(formData.dailyHours * 4)} problems from textbook`,
          `Join study group discussion`,
          `Write summary notes`
        ],
        [
          `Deep dive into ${primarySubject.name} Topic ${dayNumber}`,
          `Work through ${Math.floor(formData.dailyHours * 5)} practice problems`,
          `Research additional resources online`,
          `Create mind map of concepts`
        ],
        [
          `Practice ${primarySubject.name} application problems`,
          `Complete quiz on previous topics`,
          `Review and revise notes from Day ${d - 1}`,
          `Prepare questions for office hours`
        ]
      ];
      
      const resourceVariations = [
        [
          `${primarySubject.name} Textbook - Chapter ${w}.${d}`,
          'Video lectures and tutorials',
          'Practice problem sets',
          'Online study materials'
        ],
        [
          `${primarySubject.name} Study Guide - Section ${dayNumber}`,
          'Past exam papers',
          'Interactive simulations',
          'Peer study notes'
        ],
        [
          `${primarySubject.name} Reference Book - Unit ${w}`,
          'Khan Academy videos',
          'Practice worksheets',
          'Study group resources'
        ]
      ];
      
      const taskSet = taskVariations[dayNumber % taskVariations.length];
      const resourceSet = resourceVariations[dayNumber % resourceVariations.length];
      const topic = topicVariations[d - 1] || `Day ${d} Focus`;
      
      days.push({
        day_number: dayNumber,
        date: date.toISOString().split('T')[0],
        subject: primarySubject.name,
        focus_area: `${topic}`,
        estimated_hours: formData.dailyHours,
        tasks: taskSet,
        resources: resourceSet,
        notes: formData.style === 'visual' ? `Use diagrams and visual aids to understand ${topic.toLowerCase()}` :
               formData.style === 'reading' ? `Read thoroughly and take detailed notes on ${topic.toLowerCase()}` :
               `Focus on hands-on practice and application of ${topic.toLowerCase()}`,
      });
    }

    weeks.push({
      week_number: w,
      focus_area: `Week ${w}: ${w === 1 ? 'Foundations' : w === weeksCount ? 'Review & Practice' : 'Core Concepts'}`,
      days,
      milestone: w === weeksCount ? 
        `Complete final review for ${primarySubject.name} exam` :
        `Master Week ${w} topics`,
    });
  }

  return {
    plan_id: `mock_${Date.now()}`,
    total_days: totalDays,
    total_study_hours: Math.round(totalHours * 10) / 10,
    subjects: subjects.map(s => s.name),
    exam_dates: subjects.map(s => s.exam_date),
    daily_study_hours: formData.dailyHours,
    weeks,
    tips: [
      `Study in focused ${Math.floor(formData.dailyHours * 20)}-minute blocks`,
      'Take regular breaks to maintain concentration',
      'Review previous day\'s material before starting new topics',
      'Practice active recall and spaced repetition',
      'Create a dedicated study space free from distractions',
    ],
  };
}

/**
 * Generates a study plan using the backend API
 * 
 * Data Flow:
 * 1. Frontend form collects: subjects[], dailyHours, style
 * 2. Transform to backend schema: convert to snake_case, map style to experience_level estimate
 * 3. POST to /generate-plan endpoint
 * 4. Backend validates input, calls Pydantic AI agent
 * 5. Agent uses tools (TimeCalculator, LoadValidator) to structure plan
 * 6. Agent returns validated StudyPlanResponse
 * 7. Backend returns clean JSON with plan ID and structured weeks/days
 * 8. Frontend displays in PlanResult component
 */
export async function generateStudyPlan(formData) {
  // Use mock data if environment variable is set
  if (USE_MOCK_DATA) {
    console.log('Using mock data mode');
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 1000));
    return generateMockPlan(formData);
  }

  try {
    // Transform form data to backend API schema
    const payload = {
      subjects: formData.subjects.map(s => s.name).filter(Boolean),
      exam_dates: formData.subjects.map(s => s.exam_date).filter(Boolean),
      daily_study_hours: formData.dailyHours,
      // Map frontend style to backend learning_styles array
      learning_styles: [formData.style],
      // Backend will estimate experience_level from inputs; provide a reasonable default
      experience_level: 'intermediate',
      additional_notes: `Preferred study style: ${formData.style}`,
    };

    console.log('Sending to backend:', payload);

    const response = await fetch(`${API_BASE_URL}/generate-plan`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      const errorMessage = errorData.detail || errorData.message || `API error: ${response.status}`;
      
      // Fallback to mock data if backend fails
      console.warn('Backend error, using mock data as fallback:', errorMessage);
      return generateMockPlan(formData);
    }

    const data = await response.json();
    console.log('Received from backend:', data);
    
    // Ensure plan has required metadata for tracking
    return {
      ...data,
      subjects: payload.subjects,
      exam_dates: payload.exam_dates,
      daily_study_hours: payload.daily_study_hours,
    };
  } catch (err) {
    // Fallback to mock data on network errors
    console.warn('Network error, using mock data as fallback:', err.message);
    return generateMockPlan(formData);
  }
}

export async function checkHealth() {
  try {
    const response = await fetch(`${API_BASE_URL}/health`, {
      method: 'GET',
    });

    if (!response.ok) {
      throw new APIError('Backend is not responding', response.status);
    }

    const data = await response.json();
    return data;
  } catch (err) {
    throw new APIError(
      'Backend is not available. Make sure the server is running on port 8000.',
      0,
      err
    );
  }
}

export default {
  generateStudyPlan,
  checkHealth,
  API_BASE_URL,
};
