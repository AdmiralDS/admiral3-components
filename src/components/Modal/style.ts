import { textStyles, zIndex } from '@admiral-ds/admiral3-tokens';
import styled, { css } from 'styled-components';

import { MODAL_STATUS_ICON_SIZE, MODAL_WIDTH } from './constants';
import type { ModalStatusIconType, StyledModalProps } from './types';
import { cssToken } from '../../theme/cssToken';
import { CloseIconPlacementButton } from '../_internal/IconPlacement';

const overlayColor = cssToken(
  '--admiral-color-neutral-base-overlay-rest',
  (theme) => theme.color.neutral.base.overlay.rest,
);
const backgroundColor = cssToken(
  '--admiral-color-neutral-base-elevated-rest',
  (theme) => theme.color.neutral.base.elevated.rest,
);
const textColor = cssToken('--admiral-color-neutral-text-1-rest', (theme) => theme.color.neutral.text._1.rest);
const borderRadius = cssToken('--admiral-radius-large', (theme) => theme.radius.large);
const boxShadow = cssToken('--admiral-shadow-shadow16', (theme) => theme.shadow.shadow16);

const statusColor = {
  information: cssToken('--admiral-color-primary-text-1-rest', (theme) => theme.color.primary.text._1.rest),
  success: cssToken('--admiral-color-success-text-1-rest', (theme) => theme.color.success.text._1.rest),
  warning: cssToken('--admiral-color-warning-text-1-rest', (theme) => theme.color.warning.text._1.rest),
  danger: cssToken('--admiral-color-error-text-1-rest', (theme) => theme.color.error.text._1.rest),
} satisfies Record<ModalStatusIconType, ReturnType<typeof cssToken>>;

export const Overlay = styled.div<{ $overlayStyledCss: ReturnType<typeof css> }>`
  position: fixed;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: ${overlayColor};
  z-index: var(--admiral-z-index-modal-backdrop, ${zIndex.modalBackdrop});
  outline: none;
  ${({ $overlayStyledCss }) => $overlayStyledCss}
`;

export const ModalComponent = styled.div<StyledModalProps>`
  position: relative;
  box-sizing: border-box;
  display: flex;
  width: ${({ $dimension, $mobile }) => ($mobile ? 'calc(100% - 32px)' : `${MODAL_WIDTH[$dimension]}px`)};
  max-width: calc(100% - 32px);
  max-height: ${({ $mobile }) => ($mobile ? '84vh' : '90vh')};
  flex-direction: column;
  overflow: hidden;
  padding: 20px 0;
  border-radius: ${borderRadius};
  background-color: ${backgroundColor};
  box-shadow: ${boxShadow};
  color: ${textColor};
  ${({ $mobile }) => ($mobile ? textStyles.body.body2Long : textStyles.body.body1Long)}
  outline: none;
  z-index: var(--admiral-z-index-modal, ${zIndex.modal});
`;

export const Title = styled.h5<{ $mobile: boolean; $showCloseIcon: boolean }>`
  margin: 0;
  padding: ${({ $mobile, $showCloseIcon }) => {
    if ($mobile) return $showCloseIcon ? '0 46px 8px 16px' : '0 16px 8px';
    return $showCloseIcon ? '0 56px 8px 24px' : '0 24px 8px';
  }};
  color: ${textColor};
  ${({ $mobile }) => ($mobile ? textStyles.header.h6 : textStyles.header.h5)}
`;

export const Content = styled.div<{ $mobile: boolean }>`
  box-sizing: border-box;
  min-height: 0;
  padding: 8px ${({ $mobile }) => ($mobile ? 16 : 24)}px;
  overflow: auto;
`;

export const ButtonPanel = styled.div<{ $mobile: boolean }>`
  display: flex;
  flex-direction: ${({ $mobile }) => ($mobile ? 'column-reverse' : 'row-reverse')};
  padding: ${({ $mobile }) => ($mobile ? '16px 16px 4px' : '16px 24px 4px')};

  & > button {
    margin: ${({ $mobile }) => ($mobile ? '0 0 16px' : '0 16px 0 0')};
    ${({ $mobile }) => ($mobile ? 'width: 100%;' : '')}
  }

  & > button:first-child {
    margin: 0;
  }
`;

export const StatusIconWrapper = styled.div<{ $status: ModalStatusIconType; $mobile: boolean }>`
  width: ${MODAL_STATUS_ICON_SIZE}px;
  height: ${MODAL_STATUS_ICON_SIZE}px;
  margin-bottom: ${({ $mobile }) => ($mobile ? 6 : 8)}px;
  margin-left: ${({ $mobile }) => ($mobile ? 16 : 24)}px;
  color: ${({ $status }) => statusColor[$status]};

  & > svg {
    width: 100%;
    height: 100%;
  }
`;

export const CloseButton = styled(CloseIconPlacementButton)<{ $mobile?: boolean }>`
  position: absolute;
  top: 16px;
  right: ${({ $mobile }) => ($mobile ? 12 : 20)}px;
`;

export const emptyOverlayStyledCss = css``;
