import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';

export default function MyPlans() {
  const [plans, setPlans] = useState([]);

  useEffect(() => {
    loadPlans();
    // Check deadlines every minute
    const interval = setInterval(loadPlans, 60000);
    return () => clearInterval(interval);
  }, []);

  const loadPlans = () => {
    const stored = localStorage.getItem('studyPlans');
    if (stored) {
      const parsedPlans = JSON.parse(stored);
      const updated = parsedPlans.map(plan => ({
        ...plan,
        status: calculateStatus(plan)
      }));
      setPlans(updated);
    }
  };

  const calculateStatus = (plan) => {
    if (plan.manuallyCompleted) return 'completed';
    
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    // Get the last exam date (latest deadline)
    const deadlines = plan.exam_dates?.map(d => new Date(d)) || [];
    const lastDeadline = deadlines.length > 0 ? new Date(Math.max(...deadlines)) : null;
    
    if (!lastDeadline) return 'pending';
    
    lastDeadline.setHours(0, 0, 0, 0);
    
    if (today > lastDeadline) {
      return 'deadline_reached';
    }
    return 'pending';
  };

  const getStatusBadge = (status) => {
    const badges = {
      pending: {
        text: 'In Progress',
        class: 'bg-blue-100 text-blue-800 border-blue-200',
        icon: <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
      },
      completed: {
        text: 'Completed',
        class: 'bg-green-100 text-green-800 border-green-200',
        icon: <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
      },
      deadline_reached: {
        text: 'Deadline Passed',
        class: 'bg-red-100 text-red-800 border-red-200',
        icon: <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
      }
    };
    const badge = badges[status] || badges.pending;
    return (
      <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-medium border ${badge.class}`}>
        {badge.icon}
        {badge.text}
      </span>
    );
  };

  const markAsCompleted = (planId) => {
    const stored = localStorage.getItem('studyPlans');
    if (stored) {
      const parsedPlans = JSON.parse(stored);
      const updated = parsedPlans.map(p => 
        p.plan_id === planId ? { ...p, manuallyCompleted: true } : p
      );
      localStorage.setItem('studyPlans', JSON.stringify(updated));
      loadPlans();
    }
  };

  const deletePlan = (planId) => {
    if (confirm('Are you sure you want to delete this study plan?')) {
      const stored = localStorage.getItem('studyPlans');
      if (stored) {
        const parsedPlans = JSON.parse(stored);
        const filtered = parsedPlans.filter(p => p.plan_id !== planId);
        localStorage.setItem('studyPlans', JSON.stringify(filtered));
        loadPlans();
      }
    }
  };

  const getDaysRemaining = (examDates) => {
    if (!examDates || examDates.length === 0) return null;
    
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const deadlines = examDates.map(d => new Date(d));
    const nextDeadline = deadlines.find(d => {
      d.setHours(0, 0, 0, 0);
      return d >= today;
    });
    
    if (!nextDeadline) return null;
    
    const daysRemaining = Math.ceil((nextDeadline - today) / (1000 * 60 * 60 * 24));
    return daysRemaining;
  };

  if (plans.length === 0) {
    return (
      <section className="container">
        <div className="card p-12 text-center max-w-2xl mx-auto">
          <div className="w-20 h-20 mx-auto rounded-full bg-brand-100 flex items-center justify-center">
            <svg className="w-10 h-10 text-brand-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
          </div>
          <h2 className="mt-6 text-3xl font-bold text-gray-900">No Study Plans Yet</h2>
          <p className="mt-3 text-lg text-gray-600">Create your first study plan to start tracking your progress!</p>
          <Link to="/plan" className="inline-flex items-center gap-2 btn btn-primary mt-8 text-lg px-8 py-3">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>
            Create Study Plan
          </Link>
        </div>
      </section>
    );
  }

  return (
    <section className="container">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-8">
        <div>
          <h2 className="text-3xl font-bold text-gray-900">My Study Plans</h2>
          <p className="mt-2 text-gray-600">Track and manage all your study plans in one place</p>
        </div>
        <Link to="/plan" className="btn btn-primary">
          <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>
          Create New Plan
        </Link>
      </div>

      <div className="grid gap-6">
        {plans.map((plan) => {
          const daysRemaining = getDaysRemaining(plan.exam_dates);
          const subjects = plan.subjects?.join(', ') || 'Unknown Subject';
          
          return (
            <div key={plan.plan_id} className="card p-6 hover:shadow-lg transition-all duration-300">
              <div className="flex flex-col lg:flex-row lg:items-start gap-4">
                {/* Left section - Plan info */}
                <div className="flex-1 min-w-0">
                  <div className="flex flex-col sm:flex-row sm:items-center gap-3 mb-4">
                    <h3 className="text-xl font-bold text-gray-900 truncate">{subjects}</h3>
                    {getStatusBadge(plan.status)}
                  </div>
                  
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-4">
                    <div className="flex items-center gap-2 text-gray-600">
                      <svg className="w-5 h-5 text-brand-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                      <div>
                        <div className="text-xs text-gray-500">Days</div>
                        <div className="font-semibold">{plan.total_days}</div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 text-gray-600">
                      <svg className="w-5 h-5 text-brand-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                      <div>
                        <div className="text-xs text-gray-500">Total Hours</div>
                        <div className="font-semibold">{plan.total_study_hours}h</div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 text-gray-600">
                      <svg className="w-5 h-5 text-brand-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" /></svg>
                      <div>
                        <div className="text-xs text-gray-500">Daily</div>
                        <div className="font-semibold">{plan.daily_study_hours}h</div>
                      </div>
                    </div>
                    {daysRemaining !== null && daysRemaining >= 0 && (
                      <div className="flex items-center gap-2 text-gray-600">
                        <svg className="w-5 h-5 text-orange-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                        <div>
                          <div className="text-xs text-gray-500">Remaining</div>
                          <div className="font-semibold">{daysRemaining}d</div>
                        </div>
                      </div>
                    )}
                  </div>

                  {plan.exam_dates && plan.exam_dates.length > 0 && (
                    <div className="flex items-center gap-2 text-sm text-gray-600 mb-2">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                      <span>Exam: {plan.exam_dates.map(d => new Date(d).toLocaleDateString()).join(', ')}</span>
                    </div>
                  )}

                  <div className="flex items-center gap-2 text-xs text-gray-500">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                    Created {new Date(plan.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                  </div>
                </div>

                {/* Right section - Actions */}
                <div className="flex flex-row lg:flex-col gap-2 lg:min-w-[140px]">
                  <Link 
                    to="/result" 
                    state={{ plan }} 
                    className="btn btn-outline flex-1 lg:flex-none justify-center"
                  >
                    <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" /></svg>
                    View
                  </Link>
                  
                  {plan.status === 'pending' && (
                    <button
                      onClick={() => markAsCompleted(plan.plan_id)}
                      className="btn btn-primary flex-1 lg:flex-none justify-center"
                    >
                      <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
                      Complete
                    </button>
                  )}
                  
                  {(plan.status === 'completed' || plan.status === 'deadline_reached') && (
                    <button
                      onClick={() => deletePlan(plan.plan_id)}
                      className="btn btn-outline flex-1 lg:flex-none justify-center text-red-600 hover:bg-red-50 hover:border-red-600"
                    >
                      <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                      Delete
                    </button>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Info Panel */}
      <div className="mt-10 p-6 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-2xl border border-blue-200">
        <div className="flex items-start gap-3">
          <svg className="w-6 h-6 text-blue-600 flex-shrink-0 mt-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
          <div>
            <h3 className="font-semibold text-gray-900 mb-3">Plan Status Guide</h3>
            <div className="grid sm:grid-cols-3 gap-4 text-sm">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800 border border-blue-200">
                    <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                    In Progress
                  </span>
                </div>
                <p className="text-gray-700">Active plan before deadline</p>
              </div>
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800 border border-green-200">
                    <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
                    Completed
                  </span>
                </div>
                <p className="text-gray-700">Marked as finished</p>
              </div>
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium bg-red-100 text-red-800 border border-red-200">
                    <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                    Deadline Passed
                  </span>
                </div>
                <p className="text-gray-700">Exam date has passed</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
