import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Methodology',
  description:
    'How our closing cost calculator works: data sources, update cadence, and limitations.',
};

export default function MethodologyPage() {
  return (
    <main className="prose mx-auto max-w-3xl px-6 py-16">
      <h1>Methodology</h1>
      <p>Placeholder. Full methodology content lands in BUILD-013, drafted by the Content Agent.</p>
      <h2>Data sources</h2>
      <p>State revenue departments, county recorders, state insurance department filings.</p>
      <h2>Update cadence</h2>
      <p>Quarterly automated review, with statutory changes merged on a delayed effective date.</p>
      <h2>Limitations</h2>
      <p>
        Estimates only. Actual closing costs depend on the lender, title company, and individual
        transaction details.
      </p>
    </main>
  );
}
