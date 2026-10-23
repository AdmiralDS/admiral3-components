import type { CSSProperties, HTMLAttributes, ReactNode } from 'react';

import type { css } from 'styled-components';

import type { MODAL_DIMENSIONS } from './constants';
import type { CloseButton } from './style';
import type { DataAttributes } from '../../utils/dataAttributes';

export type ModalDimension = (typeof MODAL_DIMENSIONS)[number];
export type ModalStatusIconType = 'information' | 'success' | 'warning' | 'danger';

export interface ModalLocale {
  /** Доступное имя кнопки закрытия. */
  closeButtonAriaLabel?: string;
}

export interface ModalProps extends Omit<HTMLAttributes<HTMLDivElement>, 'onClose'> {
  /** Размер Modal. Значение по умолчанию 'l'. */
  dimension?: ModalDimension;
  /** Контейнер портала. По умолчанию document.body. */
  container?: Element;
  /** Включает mobile-компоновку. */
  mobile?: boolean;
  /** Закрывать Modal по Escape. */
  closeOnEscapeKeyDown?: boolean;
  /** Закрывать Modal по клику на подложку. */
  closeOnOutsideClick?: boolean;
  /** Отображать кнопку закрытия. */
  showCloseIcon?: boolean;
  /** Вызывается при запросе закрытия. */
  onClose?: () => void;
  /** Не возвращать фокус на исходный элемент после закрытия. */
  preventFocusRestore?: boolean;
  /** Styled-components css-миксин для подложки. */
  overlayStyledCss?: ReturnType<typeof css>;
  overlayClassName?: string;
  overlayStyle?: CSSProperties;
  locale?: ModalLocale;
  /** Функция дополнения пропсов кнопки закрытия. */
  closeButtonPropsConfig?: (
    props: React.ComponentProps<typeof CloseButton>,
  ) => Partial<React.ComponentProps<typeof CloseButton> & DataAttributes>;
}

export interface ModalContentProps extends HTMLAttributes<HTMLDivElement> {
  children?: ReactNode;
}

export interface ModalStatusIconProps extends HTMLAttributes<HTMLDivElement> {
  status: ModalStatusIconType;
}

export interface StyledModalProps {
  $dimension: ModalDimension;
  $mobile: boolean;
}
