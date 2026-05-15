/**
 * State-level data access. Full impl in BUILD-008 reads from the `states` table
 * via Drizzle. Until then, this stub returns metadata the scaffold needs.
 */

export interface StateRecord {
  code: string;
  name: string;
  slug: string;
}

const LAUNCH_STATES: StateRecord[] = [
  { code: 'TX', name: 'Texas', slug: 'texas' },
  { code: 'FL', name: 'Florida', slug: 'florida' },
  { code: 'CA', name: 'California', slug: 'california' },
  { code: 'NY', name: 'New York', slug: 'new-york' },
  { code: 'PA', name: 'Pennsylvania', slug: 'pennsylvania' },
];

export function listLaunchStates(): readonly StateRecord[] {
  return LAUNCH_STATES;
}

export function getStateBySlug(slug: string): StateRecord | undefined {
  return LAUNCH_STATES.find((s) => s.slug === slug);
}
