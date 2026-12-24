import type { MetadataRoute } from 'next';
import { describe, expect, it } from 'vitest';
import sitemap from '../sitemap';

describe('sitemap', () => {
  it('returns only the site root', () => {
    const entries: MetadataRoute.Sitemap = sitemap();
    const urls = entries.map((entry) => entry.url);
    expect(urls).toEqual(['https://hieudoanm.github.io/open.pokers/']);
  });
});
