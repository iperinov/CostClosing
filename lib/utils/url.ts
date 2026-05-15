const STATE_NAMES_BY_CODE: Record<string, string> = {
  TX: 'texas',
  FL: 'florida',
  CA: 'california',
  NY: 'new-york',
  PA: 'pennsylvania',
};

const STATE_CODES_BY_SLUG: Record<string, string> = Object.fromEntries(
  Object.entries(STATE_NAMES_BY_CODE).map(([code, slug]) => [slug, code]),
);

export function stateSlug(code: string): string | undefined {
  return STATE_NAMES_BY_CODE[code.toUpperCase()];
}

export function stateCodeFromSlug(slug: string): string | undefined {
  return STATE_CODES_BY_SLUG[slug.toLowerCase()];
}

export function slugify(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}
