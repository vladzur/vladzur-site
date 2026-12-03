import { mount } from '@vue/test-utils';
import { afterEach, describe, expect, it, vi } from 'vitest';
import Playlist from '@/components/Music/Playlist.vue';
import type { Playlist as PlaylistData } from '@/types/content';

const playlist: PlaylistData = {
  title: 'Dark Ambient Collection',
  image: '/img/playlists/dark',
  url: 'https://open.spotify.com/playlist/39u1Zw8U7SFxQ58v9Etcbn',
};

afterEach(() => {
  vi.restoreAllMocks();
});

describe('Playlist', () => {
  it('should render the title and a responsive cover', () => {
    const wrapper = mount(Playlist, { props: { playlist } });

    expect(wrapper.text()).toContain('Dark Ambient Collection');

    const image = wrapper.find('img');

    expect(image.attributes('src')).toBe('/img/playlists/dark-800.jpg');
    expect(image.attributes('loading')).toBe('lazy');
    expect(image.attributes('alt')).toBe('Portada de la playlist Dark Ambient Collection');
  });

  it('should open the playlist when the cover is clicked', async () => {
    const openSpy = vi.spyOn(window, 'open').mockImplementation(() => null);
    const wrapper = mount(Playlist, { props: { playlist } });

    await wrapper.find('figure').trigger('click');

    expect(openSpy).toHaveBeenCalledWith(
      'https://open.spotify.com/playlist/39u1Zw8U7SFxQ58v9Etcbn',
      '_blank',
      'noopener',
    );
  });
});
