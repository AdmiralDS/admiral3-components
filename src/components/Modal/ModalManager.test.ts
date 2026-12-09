import { beforeEach, describe, expect, it, vi } from 'vitest';

import { ModalManager } from './ModalManager';
import { getScrollContainer, lockScroll } from './scrollLock';

vi.mock('./scrollLock', () => ({
  getScrollContainer: vi.fn((container: HTMLElement) => container),
  lockScroll: vi.fn(() => vi.fn()),
}));

describe('ModalManager', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('registers a Modal only once and tracks the topmost Modal', () => {
    const manager = new ModalManager();
    const container = document.createElement('div');
    const first = document.createElement('div');
    const second = document.createElement('div');

    expect(manager.add(first, container)).toBe(0);
    expect(manager.add(first, container)).toBe(0);
    expect(manager.add(second, container)).toBe(1);
    expect(manager.isTopModal(first)).toBe(false);
    expect(manager.isTopModal(second)).toBe(true);
  });

  it('locks a container once and restores it after its last Modal is removed', () => {
    const restore = vi.fn();
    vi.mocked(lockScroll).mockReturnValue(restore);
    const manager = new ModalManager();
    const container = document.createElement('div');
    const first = document.createElement('div');
    const second = document.createElement('div');

    manager.add(first, container);
    manager.mount(first);
    manager.add(second, container);
    manager.mount(second);

    expect(lockScroll).toHaveBeenCalledOnce();
    manager.remove(second);
    expect(restore).not.toHaveBeenCalled();
    manager.remove(first);
    expect(restore).toHaveBeenCalledOnce();
  });

  it('promotes the previous Modal after the topmost Modal is removed', () => {
    const manager = new ModalManager();
    const container = document.createElement('div');
    const first = document.createElement('div');
    const second = document.createElement('div');
    manager.add(first, container);
    manager.add(second, container);

    manager.remove(second);

    expect(manager.isTopModal(first)).toBe(true);
  });

  it('manages scroll locking independently for different containers', () => {
    const manager = new ModalManager();
    const firstContainer = document.createElement('div');
    const secondContainer = document.createElement('div');
    const first = document.createElement('div');
    const second = document.createElement('div');

    manager.add(first, firstContainer);
    manager.mount(first);
    manager.add(second, secondContainer);
    manager.mount(second);

    expect(getScrollContainer).toHaveBeenCalledTimes(2);
    expect(lockScroll).toHaveBeenCalledTimes(2);
  });

  it('ignores removal of an unknown Modal', () => {
    const manager = new ModalManager();

    expect(manager.remove(document.createElement('div'))).toBe(-1);
    expect(lockScroll).not.toHaveBeenCalled();
  });

  it('can lock the same container again after complete cleanup', () => {
    const manager = new ModalManager();
    const container = document.createElement('div');
    const first = document.createElement('div');
    const second = document.createElement('div');

    manager.add(first, container);
    manager.mount(first);
    manager.remove(first);
    manager.add(second, container);
    manager.mount(second);

    expect(lockScroll).toHaveBeenCalledTimes(2);
    expect(manager.isTopModal(second)).toBe(true);
  });
});
