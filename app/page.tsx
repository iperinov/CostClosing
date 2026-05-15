import Link from 'next/link';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Closing Cost Calculator — county-level accuracy for buyers and sellers',
  description:
    'Estimate buyer and seller closing costs for residential real estate transactions in TX, FL, CA, NY, and PA — with county-level fee accuracy.',
};

const LAUNCH_STATES = [
  { code: 'TX', name: 'Texas', slug: 'texas' },
  { code: 'FL', name: 'Florida', slug: 'florida' },
  { code: 'CA', name: 'California', slug: 'california' },
  { code: 'NY', name: 'New York', slug: 'new-york' },
  { code: 'PA', name: 'Pennsylvania', slug: 'pennsylvania' },
];

export default function Home() {
  return (
    <main className="mx-auto max-w-3xl px-6 py-16">
      <h1 className="text-4xl font-semibold tracking-tight">Closing Cost Calculator</h1>
      <p className="text-muted-foreground mt-4 text-lg">
        County-level accuracy for buyers and sellers. Scaffolding stage — calculator UI lands in
        BUILD-003.
      </p>
      <section className="mt-12">
        <h2 className="text-2xl font-medium">Launch states</h2>
        <ul className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
          {LAUNCH_STATES.map((s) => (
            <li key={s.code}>
              <Link
                className="hover:bg-muted block rounded-lg border p-4"
                href={`/${s.slug}/closing-costs`}
              >
                {s.name}
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}
