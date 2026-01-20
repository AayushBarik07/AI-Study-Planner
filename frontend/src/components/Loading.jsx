export default function Loading() {
  return (
    <section className="container">
      <div className="mx-auto max-w-md card p-6 text-center">
        <div className="mx-auto mb-4 h-10 w-10 animate-spin rounded-full border-4 border-brand-600 border-t-transparent"></div>
        <h2 className="text-xl font-semibold text-gray-900">Generating your study plan…</h2>
        <p className="prose mt-2">This will only take a moment.</p>
      </div>
    </section>
  );
}
