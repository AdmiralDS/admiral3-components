import { forwardRef, useEffect, useRef } from 'react';

import { createPortal } from 'react-dom';

import { DEFAULT_CLOSE_BUTTON_ARIA_LABEL } from './constants';
import { manager } from './manager';
import { ModalContext } from './ModalContext';
import { CloseButton, emptyOverlayStyledCss, ModalComponent, Overlay } from './style';
import type { ModalProps } from './types';
import { refSetter } from '../../utils/refSetter';
import { getTabbableElements } from '../../utils/tabbableElements';

const nothing = () => ({});

export const Modal = forwardRef<HTMLDivElement, ModalProps>(
  (
    {
      overlayStyledCss = emptyOverlayStyledCss,
      overlayClassName,
      overlayStyle,
      dimension = 'l',
      container,
      mobile = false,
      onClose,
      closeOnEscapeKeyDown = false,
      closeOnOutsideClick = false,
      showCloseIcon = true,
      children,
      locale,
      closeButtonPropsConfig = nothing,
      preventFocusRestore = false,
      ...props
    },
    ref,
  ) => {
    const modalRef = useRef<HTMLDivElement | null>(null);
    const overlayRef = useRef<HTMLDivElement | null>(null);
    const previousFocusedElement = useRef<HTMLElement | null>(null);
    const portalContainer = container ?? document.body;

    useEffect(() => {
      const modalElement = modalRef.current;
      if (!modalElement) return;

      previousFocusedElement.current =
        modalElement.ownerDocument.activeElement instanceof HTMLElement
          ? modalElement.ownerDocument.activeElement
          : null;
      modalElement.focus();

      const modal = { containerEl: portalContainer, modalEl: modalElement };
      manager.add(modal, portalContainer);
      manager.mount(modal);

      return () => {
        manager.remove(modal);
        if (!preventFocusRestore && previousFocusedElement.current?.isConnected) {
          previousFocusedElement.current.focus();
        }
      };
    }, [portalContainer, preventFocusRestore]);

    const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
      if (event.key === 'Escape' && closeOnEscapeKeyDown) {
        event.preventDefault();
        event.stopPropagation();
        onClose?.();
        return;
      }

      if (event.key !== 'Tab' || !modalRef.current) return;

      const tabbableElements = getTabbableElements(modalRef.current);
      if (tabbableElements.length === 0) {
        event.preventDefault();
        modalRef.current.focus();
        return;
      }

      const firstElement = tabbableElements[0];
      const lastElement = tabbableElements[tabbableElements.length - 1];
      const activeElement = modalRef.current.ownerDocument.activeElement;

      if (event.shiftKey && (activeElement === firstElement || activeElement === modalRef.current)) {
        event.preventDefault();
        lastElement.focus();
      } else if (!event.shiftKey && activeElement === lastElement) {
        event.preventDefault();
        firstElement.focus();
      }
    };

    const handleMouseDown = (event: React.MouseEvent<HTMLDivElement>) => {
      if (closeOnOutsideClick && event.target === overlayRef.current) onClose?.();
    };

    const closeButtonProps = {
      dimension: 'm' as const,
      colorMode: 'neutral' as const,
      'aria-label': locale?.closeButtonAriaLabel ?? DEFAULT_CLOSE_BUTTON_ARIA_LABEL,
      $mobile: mobile,
      onClick: (event: React.MouseEvent<HTMLButtonElement>) => {
        event.stopPropagation();
        onClose?.();
      },
    };

    return createPortal(
      <Overlay
        ref={overlayRef}
        tabIndex={-1}
        onMouseDown={handleMouseDown}
        onKeyDown={handleKeyDown}
        $overlayStyledCss={overlayStyledCss}
        className={overlayClassName}
        style={overlayStyle}
      >
        <ModalComponent
          ref={refSetter(ref, modalRef)}
          tabIndex={-1}
          role="dialog"
          aria-modal="true"
          $dimension={dimension}
          $mobile={mobile}
          {...props}
        >
          <ModalContext.Provider value={{ mobile, showCloseIcon }}>{children}</ModalContext.Provider>
          {showCloseIcon && <CloseButton {...closeButtonProps} {...closeButtonPropsConfig(closeButtonProps)} />}
        </ModalComponent>
      </Overlay>,
      portalContainer,
    );
  },
);

Modal.displayName = 'Modal';
