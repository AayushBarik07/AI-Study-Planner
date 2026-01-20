import { useLocation, Link } from 'react-router-dom';
import { useEffect } from 'react';
import DayCard from '../components/DayCard.jsx';

export default function PlanResult() {
  const { state } = useLocation();
  const plan = state?.plan;

  useEffect(() => {
    if (plan && plan.plan_id) {
      // Save plan to localStorage
      const stored = localStorage.getItem('studyPlans');
      const plans = stored ? JSON.parse(stored) : [];
      
      // Check if plan already exists (by plan_id)
      const existingIndex = plans.findIndex(p => p.plan_id === plan.plan_id);
      
      if (existingIndex === -1) {
        // Add new plan with metadata
        plans.push({
          ...plan,
          created_at: new Date().toISOString(),
          manuallyCompleted: false
        });
        localStorage.setItem('studyPlans', JSON.stringify(plans));
      }
    }
  }, [plan]);

  if (!plan) {
    return (
      <section className="container">
        <div className="card p-8 text-center">
          <h2 className="text-2xl font-bold text-gray-900">No Plan Available</h2>
          <p className="mt-4 text-gray-600">Please create a study plan first.</p>
          <Link to="/plan" className="btn btn-primary mt-6">Create Plan</Link>
        </div>
      </section>
    );
  }

  return (
    <section className="container">
      {/* Header with gradient */}
      <div className="rounded-2xl bg-gradient-to-r from-brand-600 to-brand-700 p-6 sm:p-8 text-white shadow-xl mb-8">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex-1">
            <h2 className="text-3xl font-bold">Your Study Plan</h2>
            <div className="mt-3 flex flex-wrap gap-4 text-brand-100">
              <div className="flex items-center gap-2">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                <span className="font-medium">{plan.total_days} Days</span>
              </div>
              <div className="flex items-center gap-2">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                <span className="font-medium">{plan.total_study_hours}h Total</span>
              </div>
              {plan.plan_id && (
                <div className="flex items-center gap-2">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" /></svg>
                  <span className="font-mono text-sm">{plan.plan_id.slice(0, 8)}</span>
                </div>
              )}
            </div>
          </div>
          <div className="flex flex-col sm:flex-row gap-2">
            <Link to="/my-plans" className="btn bg-white text-brand-600 hover:bg-gray-100 border-0">
              <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 10h16M4 14h16M4 18h16" /></svg>
              All Plans
            </Link>
            <Link to="/plan" className="btn bg-brand-800 text-white hover:bg-brand-900 border-0">
              <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>
              Create New
            </Link>
          </div>
        </div>
      </div>

      {/* Weekly Breakdown */}
      <div className="space-y-10">
        {plan.weeks?.map((week) => (
          <div key={week.week_number} className="scroll-mt-20">
            <div className="flex items-center gap-3 mb-5">
              <div className="flex items-center justify-center w-10 h-10 rounded-full bg-brand-100 text-brand-700 font-bold">
                {week.week_number}
              </div>
              <div className="flex-1">
                <h3 className="text-xl font-bold text-gray-900">Week {week.week_number}</h3>
                <p className="text-brand-600 font-medium">{week.focus_area}</p>
              </div>
            </div>
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {week.days?.map((day) => (
                <DayCard key={day.day_number} day={day} />
              ))}
            </div>
            {week.milestone && (
              <div className="mt-4 flex items-start gap-2 p-4 bg-green-50 border border-green-200 rounded-lg">
                <svg className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                <div>
                  <span className="font-semibold text-green-900">Milestone: </span>
                  <span className="text-green-800">{week.milestone}</span>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Study Tips */}
      {plan.tips && plan.tips.length > 0 && (
        <div className="mt-12 p-6 sm:p-8 bg-gray-50 rounded-2xl border border-gray-200">
          <div className="flex items-center gap-2 mb-4">
            <svg className="w-6 h-6 text-brand-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" /></svg>
            <h3 className="text-xl font-bold text-gray-900">Study Tips</h3>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            {plan.tips.map((t, idx) => (
              <div key={idx} className="flex items-start gap-3 p-3 bg-white rounded-lg">
                <svg className="w-5 h-5 text-brand-500 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
                <span className="text-gray-700">{t}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
