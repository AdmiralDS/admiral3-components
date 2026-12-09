import { afterEach, describe, expect, it, vi } from 'vitest';

import { MODAL_SCROLL_LOCK_FULL_WIDTH_CLASS } from './constants';
import { getScrollContainer, lockScroll } from './scrollLock';

describe('Modal scroll lock', () => {
  afterEach(() => {
    document.body.replaceChildren();
    document.body.removeAttribute('style');
    document.documentElement.removeAttribute('style');
    vi.restoreAllMocks();
  });

  it('locks overflow even when the container does not currently overflow', () => {
    const container = document.createElement('div');
    document.body.append(container);

    const restore = lockScroll(container);

    expect(container.style.overflow).toBe('hidden');
    restore();
    expect(container.style.overflow).toBe('');
  });

  it('restores pre-existing overflow styles', () => {
    const container = document.createElement('div');
    container.style.overflow = 'auto';
    container.style.overflowX = 'scroll';
    container.style.overflowY = 'visible';
    document.body.append(container);

    const restore = lockScroll(container);
    restore();

    expect(container.style.overflow).toBe('auto');
    expect(container.style.overflowX).toBe('scroll');
    expect(container.style.overflowY).toBe('visible');
  });

  it('compensates an overflowing container and its full-width helpers', () => {
    const container = document.createElement('div');
    const helper = document.createElement('div');
    helper.className = MODAL_SCROLL_LOCK_FULL_WIDTH_CLASS;
    container.append(helper);
    document.body.append(container);

    vi.spyOn(container, 'scrollHeight', 'get').mockReturnValue(500);
    vi.spyOn(container, 'clientHeight', 'get').mockReturnValue(300);
    vi.spyOn(container, 'clientWidth', 'get').mockReturnValueOnce(300).mockReturnValue(316);
    container.style.paddingInlineEnd = '4px';
    helper.style.paddingInlineEnd = '2px';

    const restore = lockScroll(container);

    expect(container.style.paddingInlineEnd).toBe('20px');
    expect(helper.style.paddingInlineEnd).toBe('18px');

    restore();
    expect(container.style.paddingInlineEnd).toBe('4px');
    expect(helper.style.paddingInlineEnd).toBe('2px');
  });

  it('does not compensate a container without vertical overflow', () => {
    const container = document.createElement('div');
    document.body.append(container);
    vi.spyOn(container, 'scrollHeight', 'get').mockReturnValue(200);
    vi.spyOn(container, 'clientHeight', 'get').mockReturnValue(300);
    vi.spyOn(container, 'clientWidth', 'get').mockReturnValue(300);

    lockScroll(container);

    expect(container.style.paddingInlineEnd).toBe('');
  });

  it('compensates document-level helpers when the page scrollbar is removed', () => {
    const helper = document.createElement('div');
    helper.className = MODAL_SCROLL_LOCK_FULL_WIDTH_CLASS;
    helper.style.paddingInlineEnd = '3px';
    document.body.append(helper);
    vi.spyOn(window, 'innerWidth', 'get').mockReturnValue(1024);
    vi.spyOn(document.documentElement, 'clientWidth', 'get')
      .mockReturnValueOnce(1000)
      .mockReturnValueOnce(1000)
      .mockReturnValue(1024);

    const restore = lockScroll(document.body);

    expect(document.body.style.paddingInlineEnd).toBe('24px');
    expect(helper.style.paddingInlineEnd).toBe('27px');

    restore();
    expect(document.body.style.paddingInlineEnd).toBe('');
    expect(helper.style.paddingInlineEnd).toBe('3px');
  });

  it('uses the scrolling html element for a body portal when html owns vertical scrolling', () => {
    document.documentElement.style.overflowY = 'scroll';

    expect(getScrollContainer(document.body)).toBe(document.documentElement);
  });

  it('keeps a custom portal container as its own scroll container', () => {
    const container = document.createElement('div');
    document.body.append(container);

    expect(getScrollContainer(container)).toBe(container);
  });

  it('keeps body as the scroll container when html does not explicitly own scrolling', () => {
    expect(getScrollContainer(document.body)).toBe(document.body);
  });
});
