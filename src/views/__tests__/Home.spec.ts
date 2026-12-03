import { mount } from '@vue/test-utils';
import { useHead } from '@unhead/vue';
import { describe, expect, it, vi } from 'vitest';
import Home from '@/views/Home.vue';

vi.mock('@unhead/vue', () => ({
  useHead: vi.fn(),
}));

describe('Home', () => {
  it('should render all releases', () => {
    const wrapper = mount(Home);
    const cards = wrapper.findAll('.card');

    expect(cards).toHaveLength(4);
    expect(wrapper.text()).toContain('Anomalies');
    expect(wrapper.text()).toContain('Primitivos');
    expect(wrapper.text()).toContain('Universum');
  });

  it('should render the hero picture with high priority', () => {
    const wrapper = mount(Home);
    const image = wrapper.find('.header-image img');

    expect(image.exists()).toBe(true);
    expect(image.attributes('src')).toBe('/img/hero/vladzur-hero-1920.jpg');
    expect(image.attributes('loading')).toBe('eager');
    expect(image.attributes('fetchpriority')).toBe('high');
    expect(image.attributes('width')).toBe('1920');
  });

  it('should declare the page metadata', () => {
    mount(Home);

    expect(vi.mocked(useHead)).toHaveBeenCalledWith(
      expect.objectContaining({
        title: 'Vladzur — Drone / Dark Ambient',
      }),
    );
  });
});
