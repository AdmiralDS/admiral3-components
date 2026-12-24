import { cleanup, renderHook } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { useFormReset } from './useFormReset';

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

describe('useFormReset', () => {
  it('does not let a cancelled reset discard an earlier reset', () => {
    vi.useFakeTimers();
    const form = document.createElement('form');
    const field = document.createElement('input');
    form.append(field);
    const ref = { current: field };
    const callback = vi.fn();
    renderHook(() => useFormReset(ref, undefined, callback));

    form.reset();
    form.addEventListener('reset', (event) => event.preventDefault(), { once: true });
    form.reset();
    vi.runAllTimers();
    expect(callback).toHaveBeenCalledOnce();
  });

  it('uses the latest callback without dropping a pending reset', () => {
    vi.useFakeTimers();
    const form = document.createElement('form');
    const field = document.createElement('input');
    form.append(field);
    const ref = { current: field };
    const first = vi.fn();
    const latest = vi.fn();
    const { rerender } = renderHook((callback) => useFormReset(ref, undefined, callback), { initialProps: first });

    form.reset();
    rerender(latest);
    vi.runAllTimers();
    expect(first).not.toHaveBeenCalled();
    expect(latest).toHaveBeenCalledOnce();
  });

  it('cleans up pending resets and subscriptions on form change and unmount', () => {
    vi.useFakeTimers();
    const first = document.createElement('form');
    const second = document.createElement('form');
    const field = document.createElement('textarea');
    first.append(field);
    const ref = { current: field };
    const callback = vi.fn();
    const { rerender, unmount } = renderHook((id) => useFormReset(ref, id, callback), { initialProps: 'first' });

    first.reset();
    second.append(field);
    rerender('second');
    first.reset();
    vi.runAllTimers();
    expect(callback).not.toHaveBeenCalled();

    second.reset();
    vi.runAllTimers();
    expect(callback).toHaveBeenCalledOnce();

    second.reset();
    unmount();
    second.reset();
    vi.runAllTimers();
    expect(callback).toHaveBeenCalledOnce();
  });
});
