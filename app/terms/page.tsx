import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Terms of Service',
  description: 'Terms governing use of this site.',
};

export default function TermsPage() {
  return (
    <main className="prose mx-auto max-w-3xl px-6 py-16">
      <h1>Terms of Service</h1>
      <p>Placeholder. Legal review required before launch.</p>
    </main>
  );
}
