import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { generateStudyPlan } from '../services/api.js';

const studyStyles = [
  { value: 'visual', label: 'Visual' },
  { value: 'reading', label: 'Reading' },
  { value: 'practice', label: 'Practice' },
];

function isFuture(dateStr) {
  if (!dateStr) return false;
  const d = new Date(dateStr + 'T00:00:00');
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return d.getTime() > today.getTime();
}

export default function StudyForm() {
  const navigate = useNavigate();

  // Form state
  const [subjects, setSubjects] = useState([{ name: '', exam_date: '' }]);
  const [dailyHours, setDailyHours] = useState(3);
  const [style, setStyle] = useState('visual');

  // Validation state
  const [touched, setTouched] = useState({});
  const [submitAttempted, setSubmitAttempted] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const errors = (() => {
    const errs = { subjects: [], dailyHours: '', style: '' };
    subjects.forEach((s, idx) => {
      const rowErrors = {};
      if (!s.name || s.name.trim().length < 2) {
        rowErrors.name = 'Enter a subject (min 2 characters).';
      }
      if (!s.exam_date) {
        rowErrors.exam_date = 'Select an exam date.';
      } else if (!isFuture(s.exam_date)) {
        rowErrors.exam_date = 'Exam date must be in the future.';
      }
      errs.subjects[idx] = rowErrors;
    });
    if (!(dailyHours >= 0.5 && dailyHours <= 12)) {
      errs.dailyHours = 'Daily hours must be between 0.5 and 12.';
    }
    if (!style) {
      errs.style = 'Choose a preferred study style.';
    }
    return errs;
  })();

  const hasErrors = () => {
    const anyRowErr = errors.subjects.some((r) => r && (r.name || r.exam_date));
    return Boolean(anyRowErr || errors.dailyHours || errors.style);
  };

  const setFieldTouched = (path) => setTouched((t) => ({ ...t, [path]: true }));

  const addSubject = () => setSubjects((arr) => [...arr, { name: '', exam_date: '' }]);
  const removeSubject = (idx) => setSubjects((arr) => arr.length > 1 ? arr.filter((_, i) => i !== idx) : arr);
  const updateSubject = (idx, key, value) => setSubjects((arr) => arr.map((s, i) => i === idx ? { ...s, [key]: value } : s));

  const onSubmit = (e) => {
    e.preventDefault();
    setSubmitAttempted(true);
    if (hasErrors()) {
      // Focus first error input for accessibility
      const firstErrIdx = errors.subjects.findIndex((r) => r && (r.name || r.exam_date));
      const targetId = firstErrIdx !== -1 && errors.subjects[firstErrIdx].name ? `subject-${firstErrIdx}` :
        firstErrIdx !== -1 ? `date-${firstErrIdx}` : errors.dailyHours ? 'daily-hours' : 'style-visual';
      const el = document.getElementById(targetId);
      if (el) el.focus();
      return;
    }
    // Call API to generate study plan
    setIsLoading(true);
    generateStudyPlan({ subjects, dailyHours, style })
      .then((plan) => {
        // Success: navigate to result with plan data
        navigate('/result', { state: { plan } });
      })
      .catch((err) => {
        // Error: navigate to error page with message
        navigate('/error', { state: { error: err.message } });
      })
      .finally(() => {
        setIsLoading(false);
      });
  };

  return (
    <section className="container">
      <div className="mx-auto max-w-2xl">
        <h2 className="text-2xl font-bold text-gray-900">Create Your Study Plan</h2>
        <p className="prose mt-2">Enter subjects with their exam dates, your daily available study hours, and preferred study style. Backend connection will be added later.</p>

        <form onSubmit={onSubmit} noValidate className="card mt-6 p-6 space-y-6">
          {/* Subjects list */}
          <fieldset className="space-y-4">
            <legend className="text-sm font-semibold text-gray-900">Subjects and Exam Dates</legend>
            {subjects.map((s, idx) => {
              const rowErr = errors.subjects[idx] || {};
              const showNameErr = (submitAttempted || touched[`name-${idx}`]) && rowErr.name;
              const showDateErr = (submitAttempted || touched[`date-${idx}`]) && rowErr.exam_date;
              return (
                <div key={idx} className="grid gap-3 sm:grid-cols-[1fr,200px,auto] items-start">
                  <div>
                    <label htmlFor={`subject-${idx}`} className="block text-sm font-medium text-gray-700">Subject</label>
                    <input
                      id={`subject-${idx}`}
                      type="text"
                      className={`mt-2 w-full rounded-lg border px-3 py-2 focus:border-brand-600 focus:outline-none ${showNameErr ? 'border-red-500' : 'border-gray-300'}`}
                      placeholder="e.g., Calculus"
                      value={s.name}
                      onChange={(e) => updateSubject(idx, 'name', e.target.value)}
                      onBlur={() => setFieldTouched(`name-${idx}`)}
                      aria-invalid={Boolean(showNameErr)}
                      aria-describedby={showNameErr ? `subject-${idx}-error` : undefined}
                    />
                    {showNameErr && (
                      <p id={`subject-${idx}-error`} className="mt-1 text-sm text-red-600" role="alert">{rowErr.name}</p>
                    )}
                  </div>
                  <div>
                    <label htmlFor={`date-${idx}`} className="block text-sm font-medium text-gray-700">Exam Date</label>
                    <input
                      id={`date-${idx}`}
                      type="date"
                      className={`mt-2 w-full rounded-lg border px-3 py-2 focus:border-brand-600 focus:outline-none ${showDateErr ? 'border-red-500' : 'border-gray-300'}`}
                      value={s.exam_date}
                      onChange={(e) => updateSubject(idx, 'exam_date', e.target.value)}
                      onBlur={() => setFieldTouched(`date-${idx}`)}
                      aria-invalid={Boolean(showDateErr)}
                      aria-describedby={showDateErr ? `date-${idx}-error` : undefined}
                    />
                    {showDateErr && (
                      <p id={`date-${idx}-error`} className="mt-1 text-sm text-red-600" role="alert">{rowErr.exam_date}</p>
                    )}
                  </div>
                  <div className="pt-8">
                    <button
                      type="button"
                      className="btn btn-outline"
                      onClick={() => removeSubject(idx)}
                      aria-label={`Remove subject ${idx + 1}`}
                      disabled={subjects.length === 1}
                    >Remove</button>
                  </div>
                </div>
              );
            })}
            <div>
              <button type="button" className="btn btn-primary" onClick={addSubject} aria-label="Add subject">
                Add Subject
              </button>
            </div>
          </fieldset>

          {/* Daily hours */}
          <div>
            <label htmlFor="daily-hours" className="block text-sm font-medium text-gray-700">Daily Available Study Hours</label>
            <input
              id="daily-hours"
              type="number"
              min="0.5"
              max="12"
              step="0.5"
              className={`mt-2 w-full rounded-lg border px-3 py-2 focus:border-brand-600 focus:outline-none ${errors.dailyHours && (submitAttempted || touched['daily-hours']) ? 'border-red-500' : 'border-gray-300'}`}
              value={dailyHours}
              onChange={(e) => setDailyHours(Number(e.target.value))}
              onBlur={() => setFieldTouched('daily-hours')}
              aria-invalid={Boolean(errors.dailyHours && (submitAttempted || touched['daily-hours']))}
              aria-describedby={errors.dailyHours && (submitAttempted || touched['daily-hours']) ? 'daily-hours-error' : undefined}
            />
            {errors.dailyHours && (submitAttempted || touched['daily-hours']) && (
              <p id="daily-hours-error" className="mt-1 text-sm text-red-600" role="alert">{errors.dailyHours}</p>
            )}
          </div>

          {/* Preferred study style */}
          <fieldset>
            <legend className="block text-sm font-medium text-gray-700">Preferred Study Style</legend>
            <div className="mt-2 flex flex-wrap gap-3" role="radiogroup" aria-labelledby="style-legend">
              {studyStyles.map((s) => (
                <label key={s.value} className="inline-flex items-center gap-2 rounded-lg border border-gray-300 bg-white px-3 py-2">
                  <input
                    id={`style-${s.value}`}
                    type="radio"
                    name="study-style"
                    value={s.value}
                    checked={style === s.value}
                    onChange={(e) => setStyle(e.target.value)}
                  />
                  <span>{s.label}</span>
                </label>
              ))}
            </div>
            {errors.style && submitAttempted && (
              <p className="mt-1 text-sm text-red-600" role="alert">{errors.style}</p>
            )}
          </fieldset>

          <div className="flex items-center gap-3">
            <button type="submit" className="btn btn-primary" disabled={isLoading}>
              {isLoading ? 'Generating...' : 'Generate Plan'}
            </button>
            <button
              type="button"
              className="btn btn-outline"
              onClick={() => {
                setSubjects([{ name: '', exam_date: '' }]);
                setDailyHours(3);
                setStyle('visual');
                setTouched({});
                setSubmitAttempted(false);
              }}
              disabled={isLoading}
            >Reset</button>
          </div>
        </form>
      </div>
    </section>
  );
}
