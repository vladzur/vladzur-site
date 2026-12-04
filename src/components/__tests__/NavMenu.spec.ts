import { RouterLinkStub, mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import NavMenu from '@/components/NavMenu.vue';

function mountMenu() {
  return mount(NavMenu, {
    global: {
      stubs: {
        RouterLink: RouterLinkStub,
      },
    },
  });
}

describe('NavMenu', () => {
  it('should render the logo and the navigation links', () => {
    const wrapper = mountMenu();

    expect(wrapper.find('img').attributes('src')).toBe('/img/vladzur-logo-344.webp');
    expect(wrapper.findAllComponents(RouterLinkStub)).toHaveLength(2);
  });

  it('should toggle the mobile menu and aria-expanded', async () => {
    const wrapper = mountMenu();
    const burger = wrapper.find('.navbar-burger');

    expect(burger.attributes('aria-expanded')).toBe('false');
    expect(wrapper.find('.navbar-menu').classes()).not.toContain('is-active');

    await burger.trigger('click');

    expect(burger.attributes('aria-expanded')).toBe('true');
    expect(burger.classes()).toContain('is-active');
    expect(wrapper.find('.navbar-menu').classes()).toContain('is-active');
  });

  it('should close the mobile menu after following a link', async () => {
    const wrapper = mountMenu();

    await wrapper.find('.navbar-burger').trigger('click');
    await wrapper.findAllComponents(RouterLinkStub)[0]?.trigger('click');

    expect(wrapper.find('.navbar-menu').classes()).not.toContain('is-active');
  });
});
