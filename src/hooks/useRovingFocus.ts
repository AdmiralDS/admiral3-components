import {
  useCallback,
  useLayoutEffect,
  useReducer,
  useRef,
  useState,
  type FocusEvent,
  type KeyboardEvent,
  type RefObject,
} from 'react';

export type RovingFocusNavigationAxis = 'horizontal' | 'vertical' | 'both';
export type RovingFocusItemId = string | number;

export interface RovingFocusItem<T extends HTMLElement, Id extends RovingFocusItemId = RovingFocusItemId> {
  id: Id;
  ref: RefObject<T | null>;
  disabled?: boolean;
}

export interface UseRovingFocusOptions<T extends HTMLElement, Id extends RovingFocusItemId = RovingFocusItemId> {
  containerRef: RefObject<HTMLElement | null>;
  /**
   * Ось клавиатурного обхода. По умолчанию horizontal.
   * Элементы обходятся в DOM-порядке. CSS order и визуальные перестановки его не меняют.
   * both включает обе пары стрелок для одного линейного списка, без навигации по сетке.
   */
  navigationAxis?: RovingFocusNavigationAxis;
  /**
   * Предпочтительный элемент для первого и повторного входа через Tab и для восстановления фокуса.
   * Если он недоступен, выбирается первый доступный в DOM-порядке.
   * Пока фокус находится в группе, изменение entryItemId само по себе его не перемещает.
   * Без entryItemId при повторном входе сохраняется последняя доступная Tab-остановка.
   */
  entryItemId?: Id | null;
  loop?: boolean;
  preventScroll?: boolean;
  fallbackRef?: RefObject<HTMLElement | null>;
  isItemAvailable?: (item: RovingFocusItem<T, Id>) => boolean;
  onMoveFocus?: (item: RovingFocusItem<T, Id>) => void;
}

export interface UseRovingFocusResult<T extends HTMLElement, Id extends RovingFocusItemId = RovingFocusItemId> {
  focusableItemId: Id | null;
  /** Регистрирует элемент и возвращает cleanup. Ссылка функции сохраняется при смене настроек навигации. */
  registerItem: (item: RovingFocusItem<T, Id>) => () => void;
  /** Обновляет состояние элемента, сохраняя идентичность его регистрации. */
  updateItem: (id: Id, state: Pick<RovingFocusItem<T, Id>, 'disabled'>) => void;
  getItemTabIndex: (id: Id) => 0 | -1;
  getItems: (availableOnly?: boolean) => RovingFocusItem<T, Id>[];
  getItemById: (id: Id) => RovingFocusItem<T, Id> | undefined;
  getItemByTarget: (target: EventTarget | null, availableOnly?: boolean) => RovingFocusItem<T, Id> | undefined;
  onFocus: (event: FocusEvent<HTMLElement>) => void;
  onBlur: (event: FocusEvent<HTMLElement>) => void;
  onKeyDown: (event: KeyboardEvent<HTMLElement>) => void;
}

interface RegisteredItem<T extends HTMLElement, Id extends RovingFocusItemId> extends RovingFocusItem<T, Id> {
  /** Номер конкретной регистрации. Сохраняется при updateItem, меняется при новом registerItem. */
  registrationId: number;
}

const compareElements = (first: HTMLElement | null, second: HTMLElement | null) => {
  if (!first || !second || first === second) return 0;
  const position = first.compareDocumentPosition(second);
  const ownerWindow = first.ownerDocument.defaultView;
  if (!ownerWindow) return 0;
  if (position & ownerWindow.Node.DOCUMENT_POSITION_FOLLOWING) return -1;
  if (position & ownerWindow.Node.DOCUMENT_POSITION_PRECEDING) return 1;
  return 0;
};

const isDefaultItemAvailable = <T extends HTMLElement, Id extends RovingFocusItemId>(item: RovingFocusItem<T, Id>) =>
  !item.disabled && Boolean(item.ref.current?.isConnected);

/** Управляет единственной Tab-остановкой и клавиатурным обходом зарегистрированных элементов группы. */
export const useRovingFocus = <T extends HTMLElement, Id extends RovingFocusItemId = RovingFocusItemId>({
  containerRef,
  navigationAxis = 'horizontal',
  entryItemId = null,
  loop = true,
  preventScroll = false,
  fallbackRef,
  isItemAvailable = isDefaultItemAvailable,
  onMoveFocus,
}: UseRovingFocusOptions<T, Id>): UseRovingFocusResult<T, Id> => {
  const focusedItemIdRef = useRef<Id | null>(null);
  const focusTransferFromIdRef = useRef<Id | null>(null);
  const registrationCounterRef = useRef(0);
  const itemsRef = useRef(new Map<Id, RegisteredItem<T, Id>>());
  const availabilityRef = useRef(isItemAvailable);
  const synchronizeFocusRef = useRef<(() => void) | null>(null);
  const [focusableItemId, setFocusableItemId] = useState<Id | null>(null);
  const [, notifyRegistryChange] = useReducer((version: number) => version + 1, 0);

  // Настройки меняются независимо от времени жизни регистрации.
  useLayoutEffect(() => {
    availabilityRef.current = isItemAvailable;
  }, [isItemAvailable]);

  const checkItemAvailable = useCallback((item: RovingFocusItem<T, Id>) => availabilityRef.current(item), []);
  const getItems = useCallback(
    (availableOnly = false) => {
      const itemList = Array.from(itemsRef.current.values());
      const itemsToSort = availableOnly ? itemList.filter(checkItemAvailable) : itemList;
      return itemsToSort.sort((first, second) => compareElements(first.ref.current, second.ref.current));
    },
    [checkItemAvailable],
  );

  const registerItem = useCallback(
    (item: RovingFocusItem<T, Id>) => {
      const registrationId = ++registrationCounterRef.current;
      itemsRef.current.set(item.id, { ...item, registrationId });
      const element = item.ref.current;
      const alreadyFocused = element?.ownerDocument.activeElement === element;
      if (alreadyFocused && checkItemAvailable(item)) {
        focusedItemIdRef.current = item.id;
        if (focusTransferFromIdRef.current === item.id) focusTransferFromIdRef.current = null;
      }

      notifyRegistryChange();

      return () => {
        if (itemsRef.current.get(item.id)?.registrationId !== registrationId) return;
        itemsRef.current.delete(item.id);
        if (focusedItemIdRef.current === item.id) {
          focusTransferFromIdRef.current = item.id;
          focusedItemIdRef.current = null;
        }
        notifyRegistryChange();
      };
    },
    [checkItemAvailable],
  );

  const updateItem = useCallback((id: Id, state: Pick<RovingFocusItem<T, Id>, 'disabled'>) => {
    const item = itemsRef.current.get(id);
    if (!item || item.disabled === state.disabled) return;
    if (state.disabled && focusedItemIdRef.current === id) {
      focusTransferFromIdRef.current = id;
      focusedItemIdRef.current = null;
    }
    itemsRef.current.set(id, { ...item, disabled: state.disabled });
    notifyRegistryChange();
  }, []);

  const synchronizeFocus = useCallback(() => {
    const availableItems = getItems(true);
    const pendingId = focusTransferFromIdRef.current;
    const pendingElement = pendingId === null ? null : availableItems.find(({ id }) => id === pendingId)?.ref.current;
    if (pendingElement?.contains(pendingElement.ownerDocument.activeElement)) {
      focusedItemIdRef.current = pendingId;
      focusTransferFromIdRef.current = null;
    }

    const focusedItemId = focusedItemIdRef.current;
    const registeredFocusedItem = focusedItemId === null ? undefined : itemsRef.current.get(focusedItemId);
    const focusedItem = availableItems.find((item) => item.id === focusedItemId);
    if (registeredFocusedItem && !focusedItem) {
      focusTransferFromIdRef.current = focusedItemId;
      focusedItemIdRef.current = null;
    }

    const entryItem = availableItems.find((item) => item.id === entryItemId) ?? availableItems[0];
    const preferredId = focusedItem?.id ?? entryItemId ?? focusableItemId;
    const nextFocusableId = availableItems.find((item) => item.id === preferredId)?.id ?? availableItems[0]?.id ?? null;
    if (nextFocusableId !== focusableItemId) setFocusableItemId(nextFocusableId);

    if (focusTransferFromIdRef.current === null) return;

    const container = containerRef.current;
    const nextElement = entryItem?.ref.current;
    if (!container) return;
    const activeElement = container.ownerDocument.activeElement;
    const focusMovedOutside =
      activeElement !== null &&
      activeElement !== container.ownerDocument.body &&
      activeElement.isConnected &&
      !container.contains(activeElement);
    if (focusMovedOutside) {
      focusTransferFromIdRef.current = null;
      return;
    }

    if (entryItem && nextElement) {
      focusTransferFromIdRef.current = null;
      nextElement.focus({ preventScroll });
      focusedItemIdRef.current = entryItem.id;
      onMoveFocus?.(entryItem);
    } else {
      const fallbackElement = fallbackRef?.current;
      if (!fallbackElement || !container.contains(fallbackElement)) focusTransferFromIdRef.current = null;
      if (fallbackElement && activeElement !== fallbackElement) fallbackElement.focus({ preventScroll });
    }
  }, [containerRef, entryItemId, fallbackRef, focusableItemId, getItems, onMoveFocus, preventScroll]);

  useLayoutEffect(() => {
    synchronizeFocusRef.current = synchronizeFocus;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- Tab-остановка зависит от смонтированных DOM-узлов и должна обновиться до отрисовки.
    synchronizeFocus();
  });

  useLayoutEffect(() => {
    const container = containerRef.current;
    const ownerWindow = container?.ownerDocument.defaultView;
    if (!container || !ownerWindow?.ResizeObserver) return;
    const observer = new ownerWindow.ResizeObserver(() => synchronizeFocusRef.current?.());
    observer.observe(container);
    return () => observer.disconnect();
  }, [containerRef]);

  const getItemByTarget = useCallback(
    (target: EventTarget | null, availableOnly = true) => {
      const container = containerRef.current;
      const ownerWindow = container?.ownerDocument.defaultView;
      if (!ownerWindow || !(target instanceof ownerWindow.Node)) return undefined;
      let firstMatch: RovingFocusItem<T, Id> | undefined;
      for (const item of itemsRef.current.values()) {
        const element = item.ref.current;
        if (!element?.contains(target) || (availableOnly && !checkItemAvailable(item))) continue;
        if (!firstMatch || compareElements(element, firstMatch.ref.current) < 0) firstMatch = item;
      }
      return firstMatch;
    },
    [containerRef, checkItemAvailable],
  );

  const onFocus = useCallback(
    (event: FocusEvent<HTMLElement>) => {
      const item = getItemByTarget(event.target);
      if (!item) return;
      focusedItemIdRef.current = item.id;
      focusTransferFromIdRef.current = null;
      setFocusableItemId(item.id);
    },
    [getItemByTarget],
  );

  const onBlur = useCallback(
    (event: FocusEvent<HTMLElement>) => {
      const item = getItemByTarget(event.target, false);
      // При замене или блокировке узла браузер может отправить blur без новой цели.
      // Сохраняем владельца фокуса до очистки регистрации и восстановления в layout-эффекте.
      const intentionalBlur =
        event.target === fallbackRef?.current ||
        event.relatedTarget !== null ||
        (event.target.isConnected && item !== undefined && isItemAvailable(item));
      if (intentionalBlur) {
        if (item?.id === focusedItemIdRef.current) focusedItemIdRef.current = null;
        focusTransferFromIdRef.current = null;
      }
      if (!event.currentTarget.contains(event.relatedTarget as Node | null) && entryItemId !== null) {
        const availableItems = getItems(true);
        const entryItem = availableItems.find((candidate) => candidate.id === entryItemId) ?? availableItems[0];
        setFocusableItemId(entryItem?.id ?? null);
      }
    },
    [entryItemId, fallbackRef, getItemByTarget, getItems, isItemAvailable],
  );

  const onKeyDown = useCallback(
    (event: KeyboardEvent<HTMLElement>) => {
      if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
      const currentItem = getItemByTarget(event.target);
      if (!currentItem) return;
      const items = getItems(true);
      const currentIndex = items.findIndex((item) => item.id === currentItem.id);
      if (currentIndex < 0) return;

      let nextIndex: number;
      switch (event.key) {
        case 'Home':
          nextIndex = 0;
          break;
        case 'End':
          nextIndex = items.length - 1;
          break;
        case 'ArrowLeft':
        case 'ArrowRight':
          if (navigationAxis === 'vertical') return;
          nextIndex = currentIndex + (event.key === 'ArrowLeft' ? -1 : 1);
          break;
        case 'ArrowUp':
        case 'ArrowDown':
          if (navigationAxis === 'horizontal') return;
          nextIndex = currentIndex + (event.key === 'ArrowUp' ? -1 : 1);
          break;
        default:
          return;
      }
      nextIndex = loop ? (nextIndex + items.length) % items.length : Math.max(0, Math.min(nextIndex, items.length - 1));

      const nextItem = items[nextIndex];
      const nextElement = nextItem?.ref.current;
      if (!nextItem || !nextElement) return;
      event.preventDefault();
      focusedItemIdRef.current = nextItem.id;
      setFocusableItemId(nextItem.id);
      nextElement.focus({ preventScroll });
      onMoveFocus?.(nextItem);
    },
    [getItemByTarget, getItems, loop, navigationAxis, onMoveFocus, preventScroll],
  );

  return {
    focusableItemId,
    registerItem,
    updateItem,
    getItemTabIndex: (id) => (id === focusableItemId ? 0 : -1),
    getItems,
    getItemById: (id) => itemsRef.current.get(id),
    getItemByTarget,
    onFocus,
    onBlur,
    onKeyDown,
  };
};
