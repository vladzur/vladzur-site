import { mount } from '@vue/test-utils';
import { useHead } from '@unhead/vue';
import { describe, expect, it, vi } from 'vitest';
import Music from '@/views/Music.vue';

vi.mock('@unhead/vue', () => ({
  useHead: vi.fn(),
}));

describe('Music', () => {
  it('should render releases and playlists', () => {
    const wrapper = mount(Music);

    expect(wrapper.findAll('.card')).toHaveLength(7);
    expect(wrapper.text()).toContain('Anomalies');
    expect(wrapper.text()).toContain('Dark Ambient Collection');
    expect(wrapper.text()).toContain('Sounds of Mistery');
  });

  it('should declare the page metadata', () => {
    mount(Music);

    expect(vi.mocked(useHead)).toHaveBeenCalledWith(
      expect.objectContaining({
        title: 'Music — Vladzur',
      }),
    );
  });
});
