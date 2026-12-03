import { mount } from '@vue/test-utils';
import { afterEach, describe, expect, it, vi } from 'vitest';
import Release from '@/components/Music/Release.vue';
import type { Release as ReleaseData } from '@/types/content';

const release: ReleaseData = {
  title: 'Anomalies',
  image: '/img/covers/anomalies',
  stores: [
    { name: 'Spotify', url: 'https://open.spotify.com/album/6Rbg5pnTLEXZkCTkB3E6TC' },
    { name: 'Bandcamp', url: 'https://vladzur.bandcamp.com/album/anomalies' },
  ],
};

afterEach(() => {
  vi.restoreAllMocks();
});

describe('Release', () => {
  it('should render the title, stores and a lazy cover', () => {
    const wrapper = mount(Release, { props: { release } });

    expect(wrapper.text()).toContain('Anomalies');
    expect(wrapper.findAll('a')).toHaveLength(2);

    const image = wrapper.find('img');

    expect(image.attributes('src')).toBe('/img/covers/anomalies-800.jpg');
    expect(image.attributes('loading')).toBe('lazy');
    expect(image.attributes('alt')).toBe('Portada de Anomalies');
  });

  it('should open the first store when the cover is clicked', async () => {
    const openSpy = vi.spyOn(window, 'open').mockImplementation(() => null);
    const wrapper = mount(Release, { props: { release } });

    await wrapper.find('figure').trigger('click');

    expect(openSpy).toHaveBeenCalledWith(
      'https://open.spotify.com/album/6Rbg5pnTLEXZkCTkB3E6TC',
      '_blank',
      'noopener',
    );
  });

  it('should ignore the click when there are no stores', async () => {
    const openSpy = vi.spyOn(window, 'open').mockImplementation(() => null);
    const wrapper = mount(Release, {
      props: { release: { ...release, stores: [] } },
    });

    await wrapper.find('figure').trigger('click');

    expect(openSpy).not.toHaveBeenCalled();
  });
});
