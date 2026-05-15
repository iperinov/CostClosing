import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Privacy Policy',
  description: 'How we collect and use information on this site.',
};

export default function PrivacyPage() {
  return (
    <main className="prose mx-auto max-w-3xl px-6 py-16">
      <h1>Privacy Policy</h1>
      <p>Placeholder. Legal review required before launch.</p>
    </main>
  );
}
