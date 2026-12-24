import type { MetadataRoute } from 'next';

export const dynamic = 'force-static';

const BASE = 'https://hieudoanm.github.io/open.pokers';

const sitemap = (): MetadataRoute.Sitemap => [
  { url: `${BASE}/`, changeFrequency: 'weekly', priority: 1 }
];

export default sitemap;
