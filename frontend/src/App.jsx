import { Routes, Route, Link, useNavigate } from 'react-router-dom';
import Landing from './pages/Landing.jsx';
import StudyForm from './pages/StudyForm.jsx';
import Loading from './components/Loading.jsx';
import ErrorView from './components/Error.jsx';
import PlanResult from './pages/PlanResult.jsx';
import MyPlans from './pages/MyPlans.jsx';

function Header() {
  return (
    <header className="sticky top-0 z-50 border-b border-gray-200 bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/80 shadow-sm">
      <div className="container flex h-16 items-center justify-between">
        <Link to="/" className="flex items-center gap-2 text-xl font-bold text-brand-700 hover:text-brand-800 transition-colors">
          <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
          <span className="hidden sm:inline">Study Planner</span>
        </Link>
        <nav className="flex items-center gap-2 sm:gap-4">
          <Link to="/" className="text-sm sm:text-base text-gray-700 hover:text-brand-700 transition-colors font-medium px-2 py-1 rounded-md hover:bg-gray-100">Home</Link>
          <Link to="/my-plans" className="text-sm sm:text-base text-gray-700 hover:text-brand-700 transition-colors font-medium px-2 py-1 rounded-md hover:bg-gray-100">My Plans</Link>
          <Link to="/plan" className="btn btn-primary text-sm sm:text-base">+ Create</Link>
        </nav>
      </div>
    </header>
  );
}

function Footer() {
  return (
    <footer className="mt-20 border-t border-gray-200 bg-white">
      <div className="container py-8">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-sm text-gray-600">
            © {new Date().getFullYear()} Study Planner. All rights reserved.
          </p>
          <div className="flex items-center gap-6 text-sm text-gray-500">
            <span>Made with Aayush</span>
          </div>
        </div>
      </div>
    </footer>
  );
}

export default function App() {
  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      <main className="container py-10">
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/plan" element={<StudyForm />} />
          <Route path="/my-plans" element={<MyPlans />} />
          <Route path="/loading" element={<Loading />} />
          <Route path="/error" element={<ErrorView />} />
          <Route path="/result" element={<PlanResult />} />
        </Routes>
      </main>
      <Footer />
    </div>
  );
}
