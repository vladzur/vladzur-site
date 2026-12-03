import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import ResponsivePicture from '@/components/ResponsivePicture.vue';

describe('ResponsivePicture', () => {
  it('should render avif, webp and jpg sources with srcset', () => {
    const wrapper = mount(ResponsivePicture, {
      props: {
        base: '/img/covers/anomalies',
        alt: 'Portada de Anomalies',
        width: 800,
        height: 800,
        sizes: '300px',
      },
    });

    const sources = wrapper.findAll('source');

    expect(sources).toHaveLength(2);
    expect(sources[0]?.attributes('type')).toBe('image/avif');
    expect(sources[0]?.attributes('srcset')).toContain('/img/covers/anomalies-400.avif 400w');
    expect(sources[0]?.attributes('srcset')).toContain('/img/covers/anomalies-800.avif 800w');
    expect(sources[1]?.attributes('type')).toBe('image/webp');

    const image = wrapper.find('img');

    expect(image.attributes('src')).toBe('/img/covers/anomalies-800.jpg');
    expect(image.attributes('srcset')).toContain('/img/covers/anomalies-400.jpg 400w');
    expect(image.attributes('alt')).toBe('Portada de Anomalies');
    expect(image.attributes('width')).toBe('800');
    expect(image.attributes('height')).toBe('800');
  });

  it('should use lazy loading and auto priority by default', () => {
    const wrapper = mount(ResponsivePicture, {
      props: {
        base: '/img/covers/universum',
        alt: 'Portada de Universum',
        width: 800,
        height: 800,
        sizes: '300px',
      },
    });

    const image = wrapper.find('img');

    expect(image.attributes('loading')).toBe('lazy');
    expect(image.attributes('decoding')).toBe('async');
    expect(image.attributes('fetchpriority')).toBe('auto');
  });

  it('should accept custom widths and eager priority', () => {
    const wrapper = mount(ResponsivePicture, {
      props: {
        base: '/img/hero/vladzur-hero',
        alt: '',
        width: 1920,
        height: 1040,
        sizes: '100vw',
        widths: [640, 1280, 1920],
        loading: 'eager',
        fetchpriority: 'high',
      },
    });

    const image = wrapper.find('img');

    expect(image.attributes('src')).toBe('/img/hero/vladzur-hero-1920.jpg');
    expect(image.attributes('srcset')).toContain('/img/hero/vladzur-hero-640.jpg 640w');
    expect(image.attributes('loading')).toBe('eager');
    expect(image.attributes('fetchpriority')).toBe('high');
  });
});
