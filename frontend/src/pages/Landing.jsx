import { Link } from 'react-router-dom';

export default function Landing() {
  const features = [
    { 
      title: 'AI-Powered Plans', 
      desc: 'Intelligent study schedules optimized for your learning style and deadlines.',
      icon: <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" /></svg>
    },
    { 
      title: 'Track Progress', 
      desc: 'Monitor your study plans with status tracking and deadline management.',
      icon: <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" /></svg>
    },
    { 
      title: 'Mobile Friendly', 
      desc: 'Study on the go with a responsive design that works on any device.',
      icon: <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 18h.01M8 21h8a2 2 0 002-2V5a2 2 0 00-2-2H8a2 2 0 00-2 2v14a2 2 0 002 2z" /></svg>
    },
  ];

  return (
    <section className="container">
      {/* Hero Section */}
      <div className="mx-auto max-w-4xl text-center">
        <h2 className="text-lg font-semibold text-brand-600">Welcome to Study Planner</h2>
        <h1 className="text-4xl font-extrabold tracking-tight text-gray-900 sm:text-5xl md:text-6xl">
          Plan smarter.
          <span className="block text-brand-600 mt-2">Study better.</span>
        </h1>
        <p className="mt-6 text-lg text-gray-600 max-w-2xl mx-auto leading-relaxed">
          Create personalized, day-by-day study plans tailored to your goals, deadlines, and learning style.
          Track your progress and stay motivated every step of the way.
        </p>
        <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4">
          <Link to="/plan" className="btn btn-primary text-lg px-8 py-3 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 transition-all">
            Create Your Plan
            <svg className="w-5 h-5 ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" /></svg>
          </Link>
          <a href="#features" className="btn btn-outline text-lg px-8 py-3">Learn More</a>
        </div>
        
        {/* Stats */}
        <div className="mt-16 grid grid-cols-3 gap-8 max-w-2xl mx-auto">
          <div className="text-center">
            <div className="text-3xl font-bold text-brand-600">AI</div>
            <div className="text-sm text-gray-600 mt-1">Powered</div>
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold text-brand-600">100%</div>
            <div className="text-sm text-gray-600 mt-1">Free</div>
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold text-brand-600">24/7</div>
            <div className="text-sm text-gray-600 mt-1">Available</div>
          </div>
        </div>
      </div>

      {/* Features Section */}
      <div id="features" className="mt-24">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold text-gray-900">Everything you need to succeed</h2>
          <p className="mt-3 text-lg text-gray-600">Powerful features to help you achieve your study goals</p>
        </div>
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((f) => (
            <div key={f.title} className="card p-6 hover:shadow-xl transition-shadow duration-300 group">
              <div className="w-12 h-12 rounded-lg bg-brand-100 text-brand-600 flex items-center justify-center group-hover:bg-brand-600 group-hover:text-white transition-colors">
                {f.icon}
              </div>
              <h3 className="mt-4 text-lg font-semibold text-gray-900">{f.title}</h3>
              <p className="mt-2 text-gray-600 leading-relaxed">{f.desc}</p>
            </div>
          ))}
        </div>
      </div>

      {/* CTA Section */}
      <div className="mt-24 rounded-2xl bg-gradient-to-r from-brand-600 to-brand-700 p-8 sm:p-12 text-center text-white shadow-xl">
        <h2 className="text-3xl font-bold">Ready to start your journey?</h2>
        <p className="mt-4 text-lg text-brand-100">Create your first study plan in less than 2 minutes</p>
        <Link to="/plan" className="mt-8 inline-flex items-center gap-2 bg-white text-brand-600 px-8 py-3 rounded-lg font-semibold hover:bg-gray-100 transition-colors shadow-lg">
          Get Started Free
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" /></svg>
        </Link>
      </div>
    </section>
  );
}
