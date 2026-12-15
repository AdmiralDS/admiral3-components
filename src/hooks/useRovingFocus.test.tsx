import { createContext, createRef, useContext, useLayoutEffect, useRef, type PropsWithChildren } from 'react';

import { act, cleanup, fireEvent, render, renderHook, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import {
  useRovingFocus,
  type RovingFocusItemId,
  type UseRovingFocusOptions,
  type UseRovingFocusResult,
} from './useRovingFocus';

interface TestGroupProps extends PropsWithChildren {
  entryItemId?: RovingFocusItemId;
  navigationAxis?: UseRovingFocusOptions<HTMLButtonElement>['navigationAxis'];
  loop?: boolean;
  preventNavigation?: boolean;
  isItemAvailable?: UseRovingFocusOptions<HTMLButtonElement>['isItemAvailable'];
}

const TestGroupContext = createContext<UseRovingFocusResult<HTMLButtonElement> | null>(null);

const TestGroup = ({
  children,
  entryItemId,
  navigationAxis,
  loop,
  preventNavigation,
  isItemAvailable,
}: TestGroupProps) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const rovingFocus = useRovingFocus<HTMLButtonElement>({
    containerRef,
    entryItemId,
    navigationAxis,
    loop,
    isItemAvailable: isItemAvailable ? (item) => isItemAvailable(item) : undefined,
  });

  return (
    <TestGroupContext.Provider value={rovingFocus}>
      <div
        ref={containerRef}
        role="group"
        onBlur={rovingFocus.onBlur}
        onFocus={rovingFocus.onFocus}
        onKeyDown={(event) => {
          if (preventNavigation) event.preventDefault();
          rovingFocus.onKeyDown(event);
        }}
      >
        {children}
      </div>
    </TestGroupContext.Provider>
  );
};

const TestItem = ({ id, disabled = false }: { id: RovingFocusItemId; disabled?: boolean }) => {
  const group = useContext(TestGroupContext);
  if (!group) throw new Error('TestItem must be used inside TestGroup');
  const { getItemTabIndex, registerItem, updateItem } = group;
  const itemRef = useRef<HTMLButtonElement>(null);

  useLayoutEffect(() => registerItem({ id, ref: itemRef }), [id, registerItem]);
  useLayoutEffect(() => updateItem(id, { disabled }), [disabled, id, updateItem]);

  return (
    <button ref={itemRef} disabled={disabled} tabIndex={getItemTabIndex(id)}>
      {id}
    </button>
  );
};

describe('useRovingFocus', () => {
  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
  });

  it('keeps registration callbacks stable when navigation settings change', () => {
    const containerRef = createRef<HTMLDivElement>();
    const { result, rerender } = renderHook(
      ({ entryItemId }) =>
        useRovingFocus<HTMLButtonElement>({
          containerRef,
          entryItemId,
          isItemAvailable: (item) => !item.disabled && Boolean(item.ref.current?.isConnected),
        }),
      { initialProps: { entryItemId: 'first' } },
    );
    const { registerItem, updateItem } = result.current;
    rerender({ entryItemId: 'second' });
    expect(result.current.registerItem).toBe(registerItem);
    expect(result.current.updateItem).toBe(updateItem);
  });

  it.each(['re-register', 'update'] as const)(
    'preserves nested focus after %s while the item is available',
    (change) => {
      const containerRef = createRef<HTMLDivElement>();
      const itemRef = createRef<HTMLDivElement>();
      const entryRef = createRef<HTMLDivElement>();
      const { result } = renderHook(() =>
        useRovingFocus<HTMLDivElement>({
          containerRef,
          entryItemId: 'entry',
          isItemAvailable: change === 'update' ? () => true : undefined,
        }),
      );
      render(
        <div ref={containerRef} onFocus={(event) => result.current.onFocus(event)}>
          <div ref={entryRef} tabIndex={-1} />
          <div ref={itemRef} tabIndex={-1}>
            <input aria-label="Вложенное поле" />
          </div>
        </div>,
      );
      let unregister = () => {};
      act(() => {
        result.current.registerItem({ id: 'entry', ref: entryRef });
        unregister = result.current.registerItem({ id: 'item', ref: itemRef });
      });
      const input = screen.getByRole('textbox', { name: 'Вложенное поле' });
      act(() => input.focus());

      act(() => {
        if (change === 're-register') {
          unregister();
          result.current.registerItem({ id: 'item', ref: itemRef });
        } else {
          result.current.updateItem('item', { disabled: true });
        }
      });

      expect(input).toHaveFocus();
      expect(result.current.focusableItemId).toBe('item');
    },
  );

  it('ignores an obsolete cleanup before changing focus ownership', () => {
    const containerRef = createRef<HTMLDivElement>();
    const oldRef = createRef<HTMLButtonElement>();
    const replacementRef = createRef<HTMLButtonElement>();
    const fallbackRef = createRef<HTMLButtonElement>();
    const { result, rerender } = renderHook(() =>
      useRovingFocus<HTMLButtonElement>({ containerRef, entryItemId: 'fallback' }),
    );
    render(
      <div
        ref={containerRef}
        onFocus={(event) => result.current.onFocus(event)}
        onBlur={(event) => result.current.onBlur(event)}
      >
        <button ref={oldRef}>Old</button>
        <button ref={replacementRef}>Replacement</button>
        <button ref={fallbackRef}>Fallback</button>
      </div>,
    );
    let unregisterOld = () => {};
    act(() => {
      unregisterOld = result.current.registerItem({ id: 'shared', ref: oldRef });
      result.current.registerItem({ id: 'shared', ref: replacementRef });
      result.current.registerItem({ id: 'fallback', ref: fallbackRef });
    });
    act(() => replacementRef.current?.focus());
    act(() => unregisterOld());
    rerender();
    expect(result.current.getItemById('shared')?.ref).toBe(replacementRef);
    expect(result.current.focusableItemId).toBe('shared');
    expect(replacementRef.current).toHaveFocus();
    act(() => result.current.updateItem('shared', { disabled: true }));
    expect(fallbackRef.current).toHaveFocus();
  });

  it('restores a Tab stop after a resize reveals the container without taking external focus', () => {
    let notifyResize = () => {};
    const disconnect = vi.fn();
    vi.stubGlobal(
      'ResizeObserver',
      class {
        constructor(callback: () => void) {
          notifyResize = callback;
        }
        observe = vi.fn();
        disconnect = disconnect;
      },
    );
    const wrapperRef = createRef<HTMLDivElement>();
    const { unmount } = render(
      <>
        <div ref={wrapperRef} hidden>
          <TestGroup
            entryItemId="second"
            isItemAvailable={(item) => !item.disabled && wrapperRef.current?.hidden === false}
          >
            <TestItem id="first" />
            <TestItem id="second" />
          </TestGroup>
        </div>
        <button>Outside</button>
      </>,
    );
    const outside = screen.getByRole('button', { name: 'Outside' });
    const first = screen.getByRole('button', { name: 'first', hidden: true });
    const second = screen.getByRole('button', { name: 'second', hidden: true });
    expect(first).toHaveAttribute('tabindex', '-1');
    expect(second).toHaveAttribute('tabindex', '-1');
    act(() => outside.focus());
    act(() => {
      if (wrapperRef.current) wrapperRef.current.hidden = false;
      notifyResize();
    });
    expect(outside).toHaveFocus();
    expect(second).toHaveAttribute('tabindex', '0');
    expect(first).toHaveAttribute('tabindex', '-1');
    unmount();
    expect(disconnect).toHaveBeenCalledOnce();
  });

  it('uses the configured entry item and skips disabled items', () => {
    render(
      <TestGroup entryItemId="second">
        <TestItem id="first" />
        <TestItem id="disabled" disabled />
        <TestItem id="second" />
      </TestGroup>,
    );

    const first = screen.getByRole('button', { name: 'first' });
    const second = screen.getByRole('button', { name: 'second' });
    expect(second).toHaveAttribute('tabindex', '0');

    act(() => second.focus());
    fireEvent.keyDown(second, { key: 'ArrowRight' });
    expect(first).toHaveFocus();
    expect(screen.getByRole('button', { name: 'disabled' })).toHaveAttribute('tabindex', '-1');
  });

  it('batches availability checks when registering a large group', () => {
    const isItemAvailable = vi.fn(() => true);
    const count = 64;
    render(
      <TestGroup isItemAvailable={isItemAvailable}>
        {Array.from({ length: count }, (_, id) => (
          <TestItem key={id} id={id} />
        ))}
      </TestGroup>,
    );

    expect(screen.getByRole('button', { name: '0' })).toHaveAttribute('tabindex', '0');
    expect(isItemAvailable.mock.calls.length).toBeLessThan(count * 8);
  });

  it('supports vertical navigation, Home and End', () => {
    render(
      <TestGroup navigationAxis="vertical">
        <TestItem id="first" />
        <TestItem id="second" />
        <TestItem id="third" />
      </TestGroup>,
    );

    const first = screen.getByRole('button', { name: 'first' });
    const second = screen.getByRole('button', { name: 'second' });
    const third = screen.getByRole('button', { name: 'third' });
    act(() => first.focus());
    fireEvent.keyDown(first, { key: 'ArrowDown' });
    expect(second).toHaveFocus();
    fireEvent.keyDown(second, { key: 'End' });
    expect(third).toHaveFocus();
    fireEvent.keyDown(third, { key: 'Home' });
    expect(first).toHaveFocus();
  });

  it('supports numeric identifiers including zero', () => {
    render(
      <TestGroup entryItemId={0}>
        <TestItem id={0} />
        <TestItem id={1} />
      </TestGroup>,
    );
    const first = screen.getByRole('button', { name: '0' });
    const second = screen.getByRole('button', { name: '1' });
    expect(first).toHaveAttribute('tabindex', '0');
    act(() => first.focus());
    fireEvent.keyDown(first, { key: 'ArrowRight' });
    expect(second).toHaveFocus();
    fireEvent.keyDown(second, { key: 'ArrowRight' });
    expect(first).toHaveFocus();
  });

  it.each([
    { navigationAxis: 'horizontal', nextKey: 'ArrowRight', previousKey: 'ArrowLeft', ignoredKey: 'ArrowDown' },
    { navigationAxis: 'vertical', nextKey: 'ArrowDown', previousKey: 'ArrowUp', ignoredKey: 'ArrowRight' },
    { navigationAxis: 'both', nextKey: 'ArrowRight', previousKey: 'ArrowUp', ignoredKey: 'PageDown' },
  ] as const)(
    'respects the $navigationAxis navigation axis without wrapping',
    ({ navigationAxis, nextKey, previousKey, ignoredKey }) => {
      render(
        <TestGroup navigationAxis={navigationAxis} loop={false}>
          <TestItem id="first" />
          <TestItem id="second" />
        </TestGroup>,
      );
      const first = screen.getByRole('button', { name: 'first' });
      const second = screen.getByRole('button', { name: 'second' });
      act(() => first.focus());
      fireEvent.keyDown(first, { key: previousKey });
      expect(first).toHaveFocus();
      expect(fireEvent.keyDown(first, { key: ignoredKey })).toBe(true);
      expect(first).toHaveFocus();
      fireEvent.keyDown(first, { key: nextKey });
      expect(second).toHaveFocus();
      fireEvent.keyDown(second, { key: nextKey });
      expect(second).toHaveFocus();
      fireEvent.keyDown(second, { key: previousKey });
      expect(first).toHaveFocus();
    },
  );

  it('honors a consumer-cancelled keyboard event', () => {
    render(
      <TestGroup preventNavigation>
        <TestItem id="first" />
        <TestItem id="second" />
      </TestGroup>,
    );

    const first = screen.getByRole('button', { name: 'first' });
    act(() => first.focus());
    fireEvent.keyDown(first, { key: 'ArrowRight' });
    expect(first).toHaveFocus();
  });

  it('recovers focus when the focused item disappears', async () => {
    const { rerender } = render(
      <TestGroup>
        <TestItem id="first" />
        <TestItem id="second" />
      </TestGroup>,
    );
    act(() => screen.getByRole('button', { name: 'second' }).focus());

    rerender(
      <TestGroup>
        <TestItem id="first" />
      </TestGroup>,
    );

    await waitFor(() => expect(screen.getByRole('button', { name: 'first' })).toHaveFocus());
  });

  it('recovers focus when a registered item becomes disabled', async () => {
    const view = (disabled: boolean) => (
      <TestGroup>
        <TestItem id="first" />
        <TestItem id="second" disabled={disabled} />
      </TestGroup>
    );
    const { rerender } = render(view(false));
    act(() => screen.getByRole('button', { name: 'second' }).focus());

    rerender(view(true));

    await waitFor(() => {
      expect(screen.getByRole('button', { name: 'first' })).toHaveFocus();
      expect(screen.getByRole('button', { name: 'first' })).toHaveAttribute('tabindex', '0');
      expect(screen.getByRole('button', { name: 'second' })).toHaveAttribute('tabindex', '-1');
    });
  });

  it('removes the registry entry when cleanup runs after updateItem', () => {
    const containerRef = createRef<HTMLDivElement>();
    const itemRef = createRef<HTMLButtonElement>();
    const { result } = renderHook(() => useRovingFocus<HTMLButtonElement>({ containerRef }));
    let unregister = () => {};

    act(() => {
      unregister = result.current.registerItem({ id: 'item', ref: itemRef });
    });
    expect(result.current.getItemById('item')?.ref).toBe(itemRef);

    act(() => result.current.updateItem('item', { disabled: true }));
    expect(result.current.getItemById('item')?.disabled).toBe(true);

    act(() => unregister());

    expect(result.current.getItemById('item')).toBeUndefined();
    expect(result.current.getItems()).toHaveLength(0);
  });

  it('removes an updated registration without losing the remaining Tab stop', () => {
    const view = (disabled: boolean, showSecond = true) => (
      <>
        <TestGroup>
          <TestItem key="first" id="first" />
          {showSecond && <TestItem key="second" id="second" disabled={disabled} />}
        </TestGroup>
        <button>Outside</button>
      </>
    );
    const { rerender } = render(view(false));
    rerender(view(true));
    rerender(view(false));
    act(() => screen.getByRole('button', { name: 'second' }).focus());
    const outside = screen.getByRole('button', { name: 'Outside' });
    act(() => outside.focus());

    rerender(view(false, false));

    expect(outside).toHaveFocus();
    expect(screen.getByRole('button', { name: 'first' })).toHaveAttribute('tabindex', '0');
  });

  it('accepts an inline availability predicate and uses its latest value', () => {
    const InlineAvailabilityGroup = ({ excludedId }: { excludedId?: string }) => (
      <TestGroup isItemAvailable={(item) => !item.disabled && item.id !== excludedId && Boolean(item.ref.current)}>
        <TestItem id="first" />
        <TestItem id="second" />
        <TestItem id="third" />
      </TestGroup>
    );
    const { rerender } = render(<InlineAvailabilityGroup />);
    const first = screen.getByRole('button', { name: 'first' });
    const second = screen.getByRole('button', { name: 'second' });
    act(() => first.focus());
    fireEvent.keyDown(first, { key: 'ArrowRight' });
    expect(second).toHaveFocus();

    rerender(<InlineAvailabilityGroup />);
    expect(second).toHaveFocus();
    expect(second).toHaveAttribute('tabindex', '0');

    rerender(<InlineAvailabilityGroup excludedId="second" />);
    expect(first).toHaveFocus();
    expect(first).toHaveAttribute('tabindex', '0');
    expect(second).toHaveAttribute('tabindex', '-1');
    fireEvent.keyDown(first, { key: 'ArrowRight' });
    expect(screen.getByRole('button', { name: 'third' })).toHaveFocus();
  });

  it('updates availability outside the group without moving external focus', () => {
    const view = (excludedId?: string) => (
      <>
        <TestGroup
          entryItemId="second"
          isItemAvailable={(item) => !item.disabled && item.id !== excludedId && Boolean(item.ref.current)}
        >
          <TestItem id="first" />
          <TestItem id="second" />
        </TestGroup>
        <button>Outside</button>
      </>
    );
    const { rerender } = render(view());
    const first = screen.getByRole('button', { name: 'first' });
    const second = screen.getByRole('button', { name: 'second' });
    const outside = screen.getByRole('button', { name: 'Outside' });
    act(() => outside.focus());

    rerender(view('second'));
    expect(outside).toHaveFocus();
    expect(first).toHaveAttribute('tabindex', '0');
    expect(second).toHaveAttribute('tabindex', '-1');

    rerender(view());
    expect(outside).toHaveFocus();
    expect(second).toHaveAttribute('tabindex', '0');
    expect(first).toHaveAttribute('tabindex', '-1');
  });

  it.each(['removed', 'disabled'] as const)(
    'does not recover focus after re-registration, intentional blur and an item becoming %s',
    (action) => {
      const view = (entryItemId: string, unavailable = false) => (
        <TestGroup entryItemId={entryItemId}>
          {!(unavailable && action === 'removed') && (
            <TestItem key="first" id="first" disabled={unavailable && action === 'disabled'} />
          )}
          <TestItem key="second" id="second" />
        </TestGroup>
      );
      const { rerender } = render(view('first'));
      const first = screen.getByRole('button', { name: 'first' });
      act(() => first.focus());

      rerender(view('second'));
      expect(first).toHaveFocus();
      act(() => first.blur());
      expect(document.body).toHaveFocus();

      rerender(view('second', true));
      expect(document.body).toHaveFocus();
      expect(screen.getByRole('button', { name: 'second' })).toHaveAttribute('tabindex', '0');
    },
  );
});
