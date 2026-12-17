import type { MetadataRoute } from 'next';

export const dynamic = 'force-static';

const BASE = 'https://hieudoanm.github.io/pokers';

const sitemap = (): MetadataRoute.Sitemap => [
  { url: `${BASE}/`, changeFrequency: 'weekly', priority: 1 },
  { url: `${BASE}/app/`, changeFrequency: 'weekly', priority: 0.8 },
  { url: `${BASE}/app/equity/`, changeFrequency: 'weekly', priority: 0.9 }
];

export default sitemap;
