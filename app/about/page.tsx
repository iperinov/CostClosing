import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'About',
  description: 'Who builds and maintains this closing cost calculator.',
};

export default function AboutPage() {
  return (
    <main className="prose mx-auto max-w-3xl px-6 py-16">
      <h1>About</h1>
      <p>Placeholder. Content lands in week 4.</p>
    </main>
  );
}
