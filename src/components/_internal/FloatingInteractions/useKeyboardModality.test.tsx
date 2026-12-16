import { act, fireEvent, renderHook } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { useKeyboardModality } from './useKeyboardModality';

describe('useKeyboardModality', () => {
  it('starts in non-keyboard modality', () => {
    const { result } = renderHook(() => useKeyboardModality(document));

    expect(result.current.current).toBe(false);
  });

  it('switches to keyboard modality on keydown', () => {
    const { result } = renderHook(() => useKeyboardModality(document));

    fireEvent.keyDown(document, { key: 'Tab' });

    expect(result.current.current).toBe(true);
  });

  it('leaves keyboard modality on pointerdown', () => {
    const { result } = renderHook(() => useKeyboardModality(document));

    fireEvent.keyDown(document, { key: 'Tab' });
    fireEvent.pointerDown(document);

    expect(result.current.current).toBe(false);
  });

  it('resets keyboard modality when the document changes', () => {
    const iframe = document.createElement('iframe');
    document.body.append(iframe);
    const iframeDocument = iframe.contentDocument!;
    const { result, rerender } = renderHook(
      ({ ownerDocument }: { ownerDocument?: Document }) => useKeyboardModality(ownerDocument),
      { initialProps: { ownerDocument: document } },
    );

    fireEvent.keyDown(document, { key: 'Tab' });
    expect(result.current.current).toBe(true);

    act(() => rerender({ ownerDocument: iframeDocument }));
    expect(result.current.current).toBe(false);

    iframe.remove();
  });
});
