import { textStyles, zIndex } from '@admiral-ds/admiral3-tokens';
import styled from 'styled-components';

import { MODAL_LAYOUT, MODAL_PADDING_BLOCK, MODAL_STATUS_ICON_SIZE } from './constants';
import type {
  ModalStatusIconType,
  StyledOverlayProps,
  StyledModalProps,
  StyledModalItemProps,
  StyledStatusIconProps,
} from './types';
import { cssToken } from '../../theme/cssToken';
import { CloseIconPlacementButton } from '../_internal/IconPlacement';

const overlayColor = cssToken(
  '--admiral-color-neutral-base-overlay-rest',
  (theme) => theme.color.neutral.base.overlay.rest,
);
const backgroundColor = cssToken('--admiral-color-neutral-base-1-rest', (theme) => theme.color.neutral.base._1.rest);
const textColor = cssToken('--admiral-color-neutral-text-1-rest', (theme) => theme.color.neutral.text._1.rest);
const borderRadius = cssToken('--admiral-radius-large', (theme) => theme.radius.large);
const boxShadow = cssToken('--admiral-shadow-shadow16', (theme) => theme.shadow.shadow16);

const statusColor = {
  info: cssToken('--admiral-color-primary-text-1-rest', (theme) => theme.color.primary.text._1.rest),
  success: cssToken('--admiral-color-success-text-1-rest', (theme) => theme.color.success.text._1.rest),
  error: cssToken('--admiral-color-error-text-1-rest', (theme) => theme.color.error.text._1.rest),
  warning: cssToken('--admiral-color-warning-text-1-rest', (theme) => theme.color.warning.text._1.rest),
} satisfies Record<ModalStatusIconType, ReturnType<typeof cssToken>>;

const getModalLayout = (mobile: boolean) => MODAL_LAYOUT[mobile ? 'mobile' : 'default'];

export const Overlay = styled.div<StyledOverlayProps>`
  position: fixed;
  inset: 0;
  z-index: var(--admiral-z-index-modal, ${zIndex.modal});
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: ${overlayColor};
  box-sizing: border-box;
  /* Сохраняем отступ Modal от краёв viewport. */
  padding-inline: 16px;
  /* TODO: Улучшить анимации появления и исчезновения Modal. */
  transition: opacity 0.3s ease 0s;
  ${({ $cssMixin }) => $cssMixin}
`;

export const ModalComponent = styled.div<StyledModalProps>`
  position: relative;
  width: ${({ $width }) => ($width == undefined ? `fit-content` : typeof $width === 'number' ? `${$width}px` : $width)};
  max-width: 100%;
  max-height: ${({ $mobile }) => getModalLayout($mobile).maxHeight};
  display: flex;
  flex-direction: column;
  overflow: hidden;
  box-sizing: border-box;
  padding-block: ${MODAL_PADDING_BLOCK};
  padding-inline: ${({ $mobile }) => getModalLayout($mobile).inlinePadding};
  border-radius: ${borderRadius};
  background-color: ${backgroundColor};
  box-shadow: ${boxShadow};
  color: ${textColor};
  ${textStyles.body.body1Long}
  outline: none;
`;

export const Title = styled.h2<StyledModalItemProps>`
  margin: 0 ${({ $showCloseIcon }) => ($showCloseIcon ? '32px' : '0')} 16px 0;
  color: ${textColor};
  ${({ $mobile }) => getModalLayout($mobile).titleTypography}
`;

export const Content = styled.div<StyledModalItemProps>`
  box-sizing: border-box;
  min-height: 0;
  /* TODO: Заменить нативный scrollbar компонентом библиотеки и учесть возможные смещения layout. */
  overflow-y: auto;
  /*
   * Расширяем область прокрутки по горизонтали до внутренних краёв Modal и по вертикали на 4px в каждую сторону.
   * Расширение по вертикали сохраняет выравнивание контента и не даёт области прокрутки обрезать focus ring.
   */
  padding: 4px ${({ $mobile }) => getModalLayout($mobile).inlinePadding};
  margin: -4px -${({ $mobile }) => getModalLayout($mobile).inlinePadding};
`;

export const ButtonPanel = styled.div<StyledModalItemProps>`
  display: flex;
  flex-direction: ${({ $mobile }) => getModalLayout($mobile).buttonPanelDirection};
  gap: 16px;
  margin-top: 24px;
`;

export const StatusIconWrapper = styled.div<StyledStatusIconProps>`
  width: ${MODAL_STATUS_ICON_SIZE}px;
  height: ${MODAL_STATUS_ICON_SIZE}px;
  margin-bottom: ${({ $mobile }) => getModalLayout($mobile).statusIconMarginBottom}px;
  color: ${({ $status }) => statusColor[$status]};

  & > svg {
    width: 100%;
    height: 100%;
  }
`;

export const CloseButton = styled(CloseIconPlacementButton)<StyledModalItemProps>`
  position: absolute;
  inset: ${MODAL_PADDING_BLOCK} ${({ $mobile }) => getModalLayout($mobile).inlinePadding} auto auto;
`;
