export default function DayCard({ day }) {
  // Handle both old sample data format and new backend format
  const dayNumber = day.day_number;
  const date = day.date;
  const subject = day.subject;
  const title = day.focus_area || day.topic || 'Study Session';
  const hours = day.estimated_hours || (day.duration_minutes ? day.duration_minutes / 60 : null);
  const tasks = day.tasks || (day.learning_activity ? [day.learning_activity] : []);
  const resources = day.resources || [];
  const notes = day.notes;

  return (
    <div className="card p-5 hover:shadow-lg transition-all duration-300 border-l-4 border-brand-500">
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-brand-100 text-brand-700 text-sm font-bold">
              {dayNumber}
            </span>
            <div>
              <span className="text-xs font-semibold text-brand-600 uppercase tracking-wide">Day {dayNumber}</span>
              {date && <span className="ml-2 text-xs text-gray-500">{new Date(date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</span>}
            </div>
          </div>
        </div>
        {hours && (
          <span className="flex items-center gap-1 rounded-full bg-brand-50 px-3 py-1 text-xs font-medium text-brand-700">
            <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
            {hours < 1 ? `${Math.round(hours * 60)} min` : `${hours.toFixed(1)}h`}
          </span>
        )}
      </div>
      
      <h4 className="mt-3 text-lg font-semibold text-gray-900 leading-snug">{title}</h4>
      {subject && (
        <div className="mt-1 inline-flex items-center gap-1 text-xs text-gray-600">
          <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" /></svg>
          {subject}
        </div>
      )}
      
      {tasks.length > 0 && (
        <div className="mt-4 space-y-2">
          <div className="flex items-center gap-1 text-xs font-semibold text-gray-500 uppercase tracking-wide">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" /></svg>
            Tasks
          </div>
          <div className="space-y-1.5 pl-1">
            {tasks.map((task, idx) => (
              <div key={idx} className="flex items-start gap-2 text-sm text-gray-700">
                <svg className="w-4 h-4 mt-0.5 text-brand-500 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" /></svg>
                <span>{task}</span>
              </div>
            ))}
          </div>
        </div>
      )}
      
      {resources.length > 0 && (
        <div className="mt-4">
          <div className="flex items-center gap-1 text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" /></svg>
            Resources
          </div>
          <div className="flex flex-wrap gap-2">
            {resources.map((r, idx) => (
              <span key={idx} className="inline-flex items-center rounded-lg bg-gray-100 px-3 py-1.5 text-xs font-medium text-gray-700 hover:bg-gray-200 transition-colors">
                {r}
              </span>
            ))}
          </div>
        </div>
      )}
      
      {notes && (
        <div className="mt-4 pt-3 border-t border-gray-100">
          <div className="flex gap-2">
            <svg className="w-4 h-4 text-gray-400 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
            <p className="text-sm text-gray-600 italic leading-relaxed">{notes}</p>
          </div>
        </div>
      )}
    </div>
  );
}
