import { textStyles } from '@admiral-ds/admiral3-tokens';
import styled, { css } from 'styled-components';

import { cssToken, type CssToken } from '#src/theme/cssToken';

import type { StaticNotificationStatus, StyledStaticNotificationProps } from './types';

const borderColorMixin = css<{ $status: StaticNotificationStatus; $outlined: boolean }>`
  border-color: ${({ $status, $outlined }) => {
    if (!$outlined) {
      return 'transparent';
    }
    switch ($status) {
      case 'warning':
        return cssToken('--admiral-color-warning-stroke-1-rest', (theme) => theme.color.warning.stroke._1.rest);
      case 'error':
        return cssToken('--admiral-color-error-stroke-1-rest', (theme) => theme.color.error.stroke._1.rest);
      case 'success':
        return cssToken('--admiral-color-success-stroke-1-rest', (theme) => theme.color.success.stroke._1.rest);
      case 'info':
      default:
        return cssToken('--admiral-color-primary-stroke-1-rest', (theme) => theme.color.primary.stroke._1.rest);
    }
  }};
`;

const backgroundColorMixin = css<{ $status: StaticNotificationStatus; $filled: boolean }>`
  background-color: ${({ $status, $filled }) => {
    if (!$filled) {
      return 'transparent';
    }
    switch ($status) {
      case 'warning':
        return cssToken('--admiral-color-warning-base-3-rest', (theme) => theme.color.warning.base._3.rest);
      case 'error':
        return cssToken('--admiral-color-error-base-3-rest', (theme) => theme.color.error.base._3.rest);
      case 'success':
        return cssToken('--admiral-color-success-base-3-rest', (theme) => theme.color.success.base._3.rest);
      case 'info':
      default:
        return cssToken('--admiral-color-primary-base-3-rest', (theme) => theme.color.primary.base._3.rest);
    }
  }};
`;

const colorIcon: Record<StaticNotificationStatus, CssToken> = {
  warning: cssToken('--admiral-color-warning-text-1-rest', (theme) => theme.color.warning.text._1.rest),
  error: cssToken('--admiral-color-error-text-1-rest', (theme) => theme.color.error.text._1.rest),
  success: cssToken('--admiral-color-success-text-1-rest', (theme) => theme.color.success.text._1.rest),
  info: cssToken('--admiral-color-primary-text-1-rest', (theme) => theme.color.primary.text._1.rest),
};

export const Wrapper = styled.div<StyledStaticNotificationProps>`
  box-sizing: border-box;
  display: flex;
  padding: 15px 19px;
  align-items: flex-start;
  border: 1px solid;
  gap: 12px;
  border-radius: ${cssToken('--admiral-radius-medium', (theme) => theme.radius.medium)};

  ${borderColorMixin}
  ${backgroundColorMixin}
`;

export const IconWrapper = styled.div<{ $status: StaticNotificationStatus }>`
  width: 20px;
  height: 20px;
  color: ${(props) => colorIcon[props.$status](props)};
`;

export const WrapperContent = styled.div`
  display: flex;
  flex-direction: column;
`;

export const TitleStyled = styled.span`
  ${textStyles.subtitle.subtitle3}
  margin-bottom: 4px;
`;

export const ContentStyled = styled.span`
  ${textStyles.body.body2Long}
`;

export const ButtonPanelStyled = styled.div`
  gap: 16px;
  margin-top: 8px;
`;
