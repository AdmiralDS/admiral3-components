import type { KeyboardEvent, RefObject } from 'react';

import { manager } from './ModalManager';
import { getTabbableElements } from '../../utils/tabbableElements';

interface FocusSettings {
  initialFocusRef?: RefObject<HTMLElement | null>;
  restoreFocusRef?: RefObject<HTMLElement | null>;
  preventFocusRestore: boolean;
}

interface FocusInHandlerOptions {
  modalElement: HTMLElement;
  reactTreeFocusTargetRef: RefObject<EventTarget | null>;
  lastFocusedInsideModalRef: RefObject<HTMLElement | null>;
}

// Для фокуса намеренно сохраняем стандартное поведение прокрутки браузера. При перемещении фокуса должны становиться
// видимыми как target, переданные потребителем, так и fallback target компонента Modal.

/** Возвращает активный элемент, если он является HTMLElement из переданного document. */
export const getActiveHTMLElement = (ownerDocument: Document): HTMLElement | null => {
  const activeElement = ownerDocument.activeElement;
  const ownerWindow = ownerDocument.defaultView;

  return ownerWindow && activeElement instanceof ownerWindow.HTMLElement ? activeElement : null;
};

/** Перемещает фокус на запрошенный элемент внутри Modal или на контейнер dialog в качестве fallback. */
export const focusModal = (modalElement: HTMLElement, initialFocusRef?: RefObject<HTMLElement | null>): void => {
  const initialFocusElement = initialFocusRef?.current;
  if (initialFocusElement?.isConnected && modalElement.contains(initialFocusElement)) {
    initialFocusElement.focus();

    // Недоступный или скрытый элемент может проигнорировать focus(). Используем контейнер dialog как fallback,
    // чтобы сохранить фокус внутри.
    if (!modalElement.contains(getActiveHTMLElement(modalElement.ownerDocument))) {
      modalElement.focus();
    }
    return;
  }

  modalElement.focus();
};

/** Создаёт обработчик, удерживающий фокус внутри верхнего Modal. */
export const createFocusInHandler = ({
  modalElement,
  reactTreeFocusTargetRef,
  lastFocusedInsideModalRef,
}: FocusInHandlerOptions): ((event: FocusEvent) => void) => {
  return (event) => {
    const target = event.target;
    const isInsideModalReactTree = reactTreeFocusTargetRef.current === target;

    // Сбрасываем React-маркер при каждом переходе фокуса, чтобы он не устарел, пока другой Modal находится сверху.
    reactTreeFocusTargetRef.current = null;

    if (!manager.isTopModal(modalElement)) return;

    const ownerWindow = modalElement.ownerDocument.defaultView;
    if (!ownerWindow || !(target instanceof ownerWindow.Node)) return;

    const isInsideModalDom = modalElement.contains(target);
    // Портал находится вне DOM-поддерева Modal, но React всё равно распространяет его событие фокуса по дереву Modal.
    if (isInsideModalDom || isInsideModalReactTree) return;

    const lastFocusedElement = lastFocusedInsideModalRef.current;
    if (lastFocusedElement?.isConnected && modalElement.contains(lastFocusedElement)) {
      lastFocusedElement.focus();
      return;
    }

    modalElement.focus();
  };
};

/** Удерживает навигацию по Tab внутри Modal. */
export const trapTabFocus = (event: KeyboardEvent<HTMLDivElement>, modalElement: HTMLElement): void => {
  const tabbableElements = getTabbableElements(modalElement);
  if (tabbableElements.length === 0) {
    event.preventDefault();
    modalElement.focus();
    return;
  }

  const firstElement = tabbableElements[0];
  const lastElement = tabbableElements[tabbableElements.length - 1];
  const activeElement = getActiveHTMLElement(modalElement.ownerDocument);

  if (event.shiftKey && (activeElement === firstElement || activeElement === modalElement)) {
    event.preventDefault();
    lastElement.focus();
  } else if (!event.shiftKey && activeElement === lastElement) {
    event.preventDefault();
    firstElement.focus();
  }
};

/** Восстанавливает фокус на настроенный target или элемент, активный перед открытием Modal. */
export const restoreModalFocus = (
  previouslyFocusedElement: HTMLElement | null,
  { restoreFocusRef, preventFocusRestore }: FocusSettings,
): void => {
  if (preventFocusRestore) return;

  const configuredRestoreTarget = restoreFocusRef?.current;
  const restoreTarget = configuredRestoreTarget?.isConnected ? configuredRestoreTarget : previouslyFocusedElement;
  if (restoreTarget?.isConnected) restoreTarget.focus();
};
