import { textStyles } from '@admiral-ds/admiral3-tokens';
import type { CSSObject } from 'styled-components';

interface ModalLayoutConfig {
  maxHeight: string;
  inlinePadding: string;
  titleTypography: CSSObject;
  statusIconMarginBottom: number;
  buttonPanelDirection: 'row-reverse' | 'column-reverse';
}

export const MODAL_PADDING_BLOCK = '24px';

export const MODAL_LAYOUT = {
  default: {
    maxHeight: '90vh',
    inlinePadding: '24px',
    titleTypography: textStyles.header.h5,
    statusIconMarginBottom: 8,
    buttonPanelDirection: 'row-reverse',
  },
  mobile: {
    maxHeight: '84vh',
    inlinePadding: '16px',
    titleTypography: textStyles.header.h6,
    statusIconMarginBottom: 6,
    buttonPanelDirection: 'column-reverse',
  },
} as const satisfies Record<'default' | 'mobile', ModalLayoutConfig>;

export const MODAL_STATUS_ICON_SIZE = 40;
export const MODAL_STATUS_ICON_TYPES = ['info', 'success', 'error', 'warning'] as const;
export const DEFAULT_CLOSE_BUTTON_ARIA_LABEL = 'Закрыть';

export const MODAL_SCROLL_LOCK_FULL_WIDTH_CLASS = 'admiral-scroll-lock-full-width';
