import { forwardRef, useLayoutEffect, useMemo, useRef } from 'react';

import { createPortal } from 'react-dom';

import { DEFAULT_CLOSE_BUTTON_ARIA_LABEL } from './constants';
import {
  createFocusInHandler,
  focusModal,
  getActiveHTMLElement,
  restoreModalFocus,
  trapTabFocus,
} from './focusManagement';
import { ModalContext } from './ModalContext';
import { manager } from './ModalManager';
import { CloseButton, ModalComponent, Overlay } from './style';
import type { ModalProps } from './types';
import { refSetter } from '../../utils/refSetter';

export const Modal = forwardRef<HTMLDivElement, ModalProps>(
  (
    {
      overlayStyles,
      container,
      width,
      mobile = false,
      onClose,
      closeOnEscapeKeyDown = false,
      closeOnOutsideClick = false,
      showCloseIcon = true,
      children,
      closeButtonProps,
      initialFocusRef,
      restoreFocusRef,
      preventFocusRestore = false,
      ...props
    },
    ref,
  ) => {
    const modalRef = useRef<HTMLDivElement | null>(null);
    const overlayRef = useRef<HTMLDivElement | null>(null);
    // Хранит элемент, на котором был фокус перед открытием Modal.
    const previouslyFocusedElementRef = useRef<HTMLElement | null>(null);
    // Хранит актуальные настройки фокуса без перезапуска lifecycle effect компонента Modal.
    const focusSettingsRef = useRef({ initialFocusRef, restoreFocusRef, preventFocusRestore });
    // Отслеживает события фокуса, распространяющиеся по React-дереву Modal, включая вложенные порталы.
    const reactTreeFocusTargetRef = useRef<EventTarget | null>(null);
    // Хранит последний DOM-элемент в Modal, получивший фокус, как стабильный fallback target.
    const lastFocusedInsideModalRef = useRef<HTMLElement | null>(null);
    // Modal является клиентским компонентом и не поддерживает server-side rendering.
    const ownerDocument = container?.ownerDocument ?? document;
    const portalContainer = container ?? ownerDocument.body;

    useLayoutEffect(() => {
      focusSettingsRef.current = { initialFocusRef, restoreFocusRef, preventFocusRestore };
    }, [initialFocusRef, restoreFocusRef, preventFocusRestore]);

    useLayoutEffect(() => {
      const modalElement = modalRef.current;
      if (!modalElement) return;

      previouslyFocusedElementRef.current = getActiveHTMLElement(ownerDocument);

      // Регистрируем до перемещения фокуса, чтобы вложенный Modal сначала стал верхним.
      manager.add(modalElement, portalContainer);
      manager.mount(modalElement);

      lastFocusedInsideModalRef.current = modalElement;
      focusModal(modalElement, focusSettingsRef.current.initialFocusRef);

      const handleDocumentFocusIn = createFocusInHandler({
        modalElement,
        reactTreeFocusTargetRef,
        lastFocusedInsideModalRef,
      });

      // Используем bubbling, чтобы React успел отметить события фокуса из вложенных порталов до их попадания в document.
      ownerDocument.addEventListener('focusin', handleDocumentFocusIn);

      return () => {
        ownerDocument.removeEventListener('focusin', handleDocumentFocusIn);
        manager.remove(modalElement);
        reactTreeFocusTargetRef.current = null;
        lastFocusedInsideModalRef.current = null;
        restoreModalFocus(previouslyFocusedElementRef.current, focusSettingsRef.current);
      };
    }, [ownerDocument, portalContainer]);

    const handleFocusCapture = (event: React.FocusEvent<HTMLDivElement>) => {
      // Capture на Overlay включает вложенные порталы и выполняется до того, как потомки смогут остановить propagation.
      reactTreeFocusTargetRef.current = event.target;

      const modalElement = modalRef.current;
      const target = event.target;
      const ownerWindow = ownerDocument.defaultView;
      if (modalElement && ownerWindow && target instanceof ownerWindow.HTMLElement && modalElement.contains(target)) {
        lastFocusedInsideModalRef.current = target;
      }
    };

    const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
      const modalElement = modalRef.current;
      if (!modalElement || !manager.isTopModal(modalElement)) return;
      if (event.defaultPrevented) return;

      if (event.key === 'Escape') {
        if (!closeOnEscapeKeyDown) return;

        event.preventDefault();
        event.stopPropagation();
        onClose?.();
        return;
      }

      if (event.key !== 'Tab') return;
      trapTabFocus(event, modalElement);
    };

    const handleMouseDown = (event: React.MouseEvent<HTMLDivElement>) => {
      const modalElement = modalRef.current;
      if (
        modalElement &&
        manager.isTopModal(modalElement) &&
        closeOnOutsideClick &&
        event.target === overlayRef.current
      ) {
        onClose?.();
      }
    };

    const handleCloseButtonClick = (event: React.MouseEvent<HTMLButtonElement>) => {
      event.stopPropagation();
      onClose?.();
    };
    const contextValue = useMemo(() => ({ mobile, showCloseIcon }), [mobile, showCloseIcon]);

    return createPortal(
      <Overlay
        ref={overlayRef}
        onMouseDown={handleMouseDown}
        onKeyDown={handleKeyDown}
        onFocusCapture={handleFocusCapture}
        $cssMixin={overlayStyles?.cssMixin}
        className={overlayStyles?.className}
        style={overlayStyles?.style}
      >
        {/*
         * Не применяем `inert` или `aria-hidden` к фоновым веткам DOM. Tooltip, Dropdown или другой popup потребителя
         * может быть логически вложен в Modal, но отрисован через портал в `body`. `inert` сделает его неинтерактивным,
         * а `aria-hidden` удалит его из accessibility tree.
         *
         * Поведение Modal обеспечивают `aria-modal`, focus trapping, Overlay и scroll locking.
         */}
        <ModalComponent
          ref={refSetter(ref, modalRef)}
          tabIndex={-1}
          role="dialog"
          aria-modal="true"
          $mobile={mobile}
          $width={width}
          {...props}
        >
          <ModalContext.Provider value={contextValue}>{children}</ModalContext.Provider>
          {showCloseIcon && (
            <CloseButton
              aria-label={DEFAULT_CLOSE_BUTTON_ARIA_LABEL}
              {...closeButtonProps}
              type="button"
              dimension="m"
              colorMode="neutral"
              $mobile={mobile}
              onClick={handleCloseButtonClick}
            />
          )}
        </ModalComponent>
      </Overlay>,
      portalContainer,
    );
  },
);

Modal.displayName = 'Modal';
