import { useLocation, Link } from 'react-router-dom';

export default function ErrorView() {
  const { state } = useLocation();
  const error = state?.error || 'Something went wrong. Please try again.';

  return (
    <section className="container">
      <div className="mx-auto max-w-md card p-6 text-center">
        <h2 className="text-xl font-semibold text-red-600">Error</h2>
        <p className="prose mt-2 text-gray-700">{error}</p>
        <div className="mt-6 flex gap-3 justify-center">
          <Link to="/plan" className="btn btn-primary">Back to Form</Link>
          <Link to="/" className="btn btn-outline">Home</Link>
        </div>
      </div>
    </section>
  );
}
