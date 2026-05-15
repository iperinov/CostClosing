import type { MetadataRoute } from 'next';

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000';

/**
 * Static pages only at the scaffold stage. State/county/guide URLs land in BUILD-014.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  return [
    { url: `${SITE_URL}/`, lastModified: now, changeFrequency: 'weekly', priority: 1 },
    { url: `${SITE_URL}/methodology`, lastModified: now, changeFrequency: 'monthly' },
    { url: `${SITE_URL}/about`, lastModified: now, changeFrequency: 'yearly' },
    { url: `${SITE_URL}/privacy`, lastModified: now, changeFrequency: 'yearly' },
    { url: `${SITE_URL}/terms`, lastModified: now, changeFrequency: 'yearly' },
  ];
}
