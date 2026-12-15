import type { AriaAttributes, ButtonHTMLAttributes, HTMLAttributes, ReactNode, RefObject } from 'react';

import type { MODAL_STATUS_ICON_TYPES } from './constants';
import type { ComponentStyleConfig } from '../../types';
import type { DataAttributes } from '../../utils/dataAttributes';

export type ModalCloseButtonProps = AriaAttributes &
  Pick<ButtonHTMLAttributes<HTMLButtonElement>, 'id' | 'className' | 'title' | 'tabIndex'> &
  DataAttributes;

export interface ModalProps extends Omit<HTMLAttributes<HTMLDivElement>, 'onClose'> {
  /** Ширина окна Modal. */
  width?: number | string;
  /** Использовать mobile-компоновку. */
  mobile?: boolean;
  /** Вызывается при запросе закрыть Modal. */
  onClose?: () => void;
  /** Вызывать `onClose` при нажатии Escape. */
  closeOnEscapeKeyDown?: boolean;
  /** Вызывать `onClose` при клике на подложку. */
  closeOnOutsideClick?: boolean;
  /** Показывать кнопку закрытия. */
  showCloseIcon?: boolean;
  /** Безопасные HTML-, ARIA- и data-атрибуты кнопки закрытия. */
  closeButtonProps?: ModalCloseButtonProps;
  /** Ссылка на элемент внутри Modal, который получает фокус после открытия. */
  initialFocusRef?: RefObject<HTMLElement | null>;
  /** Ссылка на элемент, который получает фокус после закрытия вместо элемента, активного перед открытием Modal. */
  restoreFocusRef?: RefObject<HTMLElement | null>;
  /** Не восстанавливать фокус после закрытия. Имеет приоритет над `restoreFocusRef`. */
  preventFocusRestore?: boolean;
  /** DOM-контейнер портала. По умолчанию `document.body`. */
  container?: HTMLElement;
  /** Настройки пользовательской стилизации подложки Modal. */
  overlayStyles?: ComponentStyleConfig;
}

/** Тип статусной иконки. */
export type ModalStatusIconType = (typeof MODAL_STATUS_ICON_TYPES)[number];

interface ModalChildProps {
  children?: ReactNode;
}

export interface ModalContentProps extends HTMLAttributes<HTMLDivElement>, ModalChildProps {}

export interface ModalTitleProps extends HTMLAttributes<HTMLHeadingElement>, ModalChildProps {}

export interface ModalButtonPanelProps extends HTMLAttributes<HTMLDivElement>, ModalChildProps {}

export interface ModalStatusIconProps extends HTMLAttributes<HTMLDivElement> {
  status: ModalStatusIconType;
}

export interface StyledModalItemProps {
  $mobile: boolean;
  $showCloseIcon?: boolean;
}

export interface StyledModalProps extends StyledModalItemProps {
  $width?: number | string;
}

export interface StyledOverlayProps {
  $cssMixin?: ComponentStyleConfig['cssMixin'];
}

export interface StyledStatusIconProps extends StyledModalItemProps {
  $status: ModalStatusIconType;
}
