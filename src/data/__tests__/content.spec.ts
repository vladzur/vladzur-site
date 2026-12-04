import { describe, expect, it } from 'vitest';
import { playlists } from '@/data/playlists';
import { releases } from '@/data/releases';

describe('content data', () => {
  it('should expose the expected releases', () => {
    expect(releases).toHaveLength(4);
    expect(releases.map((release) => release.title)).toEqual([
      'Anomalies',
      'Primitivos',
      'Domerita Torilca',
      'Universum',
    ]);
  });

  it('should expose the expected playlists', () => {
    expect(playlists).toHaveLength(3);
    expect(playlists.map((playlist) => playlist.title)).toEqual([
      'Dark Ambient Collection',
      'Halloween Atmosphere',
      'Sounds of Mistery',
    ]);
  });

  it('should use extensionless cover base paths', () => {
    for (const item of [...releases, ...playlists]) {
      expect(item.image).toMatch(/^\/img\/(covers|playlists)\/[a-z0-9-]+$/);
    }
  });

  it('should have at least one https store and a unique title per release', () => {
    const titles = new Set<string>();

    for (const release of releases) {
      expect(release.stores.length).toBeGreaterThan(0);
      expect(titles.has(release.title)).toBe(false);
      titles.add(release.title);

      for (const store of release.stores) {
        expect(store.url.startsWith('https://')).toBe(true);
      }
    }
  });

  it('should use https playlist urls', () => {
    for (const playlist of playlists) {
      expect(playlist.url.startsWith('https://')).toBe(true);
    }
  });
});
