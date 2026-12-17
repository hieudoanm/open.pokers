import type { MetadataRoute } from 'next';
import { describe, expect, it } from 'vitest';
import { POKER_TOOLS } from '@/components/poker-tools';
import sitemap from '../sitemap';

describe('sitemap', () => {
  it('returns the site root and every tool page', () => {
    const entries: MetadataRoute.Sitemap = sitemap();
    const urls = entries.map((entry) => entry.url);
    expect(urls[0]).toBe('https://hieudoanm.github.io/pokers/');
    expect(urls).toContain('https://hieudoanm.github.io/pokers/app/');
    for (const tool of POKER_TOOLS) {
      expect(urls).toContain(
        `https://hieudoanm.github.io/pokers/app/${tool.slug}/`
      );
    }
    expect(new Set(urls).size).toBe(urls.length);
  });
});
