import { useCallback, useLayoutEffect, useRef, useState } from 'react';
import type { ForwardedRef, RefCallback, RefObject } from 'react';

import { useRovingFocus } from '#src/hooks/useRovingFocus';
import { refSetter } from '#src/utils/refSetter';

import type { ContentSwitcherContextValue } from './ContentSwitcherContext';
import type { ContentSwitcherProps } from './types';

type FocusHandlers = Pick<ContentSwitcherProps, 'onKeyDown' | 'onFocus' | 'onBlur'>;

interface UseContentSwitcherFocusOptions extends FocusHandlers, Pick<ContentSwitcherProps, 'children'> {
  simple: boolean;
  preferredValue?: string;
  forwardedRef: ForwardedRef<HTMLDivElement>;
}

export const useContentSwitcherFocus = ({
  simple,
  preferredValue,
  forwardedRef,
  children,
  onKeyDown,
  onFocus,
  onBlur,
}: UseContentSwitcherFocusOptions) => {
  const simpleContainerRef = useRef<HTMLDivElement>(null);
  const animatedContainerRef = useRef<HTMLDivElement>(null);
  const containerRef = simple ? simpleContainerRef : animatedContainerRef;
  const registeredItems = useRef(new Map<string, RefObject<HTMLButtonElement | null>>());
  const previousFocus = useRef<{ container: HTMLDivElement; value: string }>(undefined);
  const [availableValues, setAvailableValues] = useState<string[]>();

  const rememberFocus = useCallback((container: HTMLDivElement | null) => {
    if (!container) return;
    if (previousFocus.current?.container === container) previousFocus.current = undefined;

    return () => {
      const activeElement = container.ownerDocument.activeElement;
      if (!activeElement || !container.contains(activeElement)) return;

      for (const [value, itemRef] of registeredItems.current) {
        if (itemRef.current === activeElement) {
          previousFocus.current = { container, value };
          break;
        }
      }
    };
  }, []);
  const mergedRef = useCallback<RefCallback<HTMLDivElement>>(
    (container: HTMLDivElement | null) => refSetter(rememberFocus, containerRef, forwardedRef)(container),
    [containerRef, forwardedRef, rememberFocus],
  );

  const entryValue =
    preferredValue !== undefined && availableValues?.includes(preferredValue) ? preferredValue : availableValues?.[0];
  const {
    focusableItemId,
    registerItem: registerRovingItem,
    updateItem,
    getItems,
    onKeyDown: handleRovingKeyDown,
    onFocus: handleRovingFocus,
    onBlur: handleRovingBlur,
  } = useRovingFocus<HTMLButtonElement, string>({
    containerRef,
    entryItemId: entryValue ?? preferredValue,
    navigationAxis: 'horizontal',
  });

  const registerItem = useCallback<ContentSwitcherContextValue['registerItem']>(
    (item) => {
      const items = registeredItems.current;
      if (items.has(item.id)) {
        throw new Error(`ContentSwitcher.Item value "${item.id}" must be unique in its group`);
      }

      const unregister = registerRovingItem(item);
      items.set(item.id, item.ref);
      return () => {
        items.delete(item.id);
        unregister();
      };
    },
    [registerRovingItem],
  );

  useLayoutEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const currentItems = getItems();
    const itemsById = registeredItems.current;
    // После замены контейнера реестр может ещё содержать сегменты из предыдущего рендера.
    if (currentItems.length !== itemsById.size || currentItems.some(({ id, ref }) => itemsById.get(id) !== ref)) return;

    const items = getItems(true).filter(({ ref: itemRef }) => container.contains(itemRef.current));
    const restoreValue = previousFocus.current?.value;
    previousFocus.current = undefined;
    const { activeElement, body } = container.ownerDocument;
    if (restoreValue !== undefined && activeElement === body) {
      const item = items.find(({ id }) => id === restoreValue) ?? items.find(({ id }) => id === entryValue) ?? items[0];
      item?.ref.current?.focus({ preventScroll: true });
    }

    if (availableValues === undefined && currentItems.length === 0) return;
    if (availableValues?.length !== items.length || items.some(({ id }, index) => availableValues[index] !== id)) {
      setAvailableValues(items.map(({ id }) => id));
    }
  }, [availableValues, children, containerRef, entryValue, getItems]);

  const focusHandlers: FocusHandlers = {
    onKeyDown: (event) => {
      onKeyDown?.(event);
      handleRovingKeyDown(event);
    },
    onFocus: (event) => {
      onFocus?.(event);
      if (!event.defaultPrevented) handleRovingFocus(event);
    },
    onBlur: (event) => {
      onBlur?.(event);
      handleRovingBlur(event);
    },
  };

  return {
    mergedRef,
    availableValues,
    entryValue,
    focusableValue: focusableItemId ?? entryValue,
    registerItem,
    updateItem,
    focusHandlers,
  };
};
