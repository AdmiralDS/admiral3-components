import styled, { css } from 'styled-components';

import { durationShort3, easingLinear, hoverPressLeaveTransition } from '#src/theme/animation';
import { cssToken } from '#src/theme/cssToken';

import { CONTENT_SWITCHER_DIMENSION_PARAMETERS, SIMPLE_SELECTED_TYPOGRAPHY } from './constants';
import type {
  StyledContentSwitcherAnimateProps,
  StyledContentSwitcherContainerProps,
  StyledContentSwitcherItemProps,
} from './types';

const baseRest = cssToken('--admiral-color-neutral-base-1-rest', (theme) => theme.color.neutral.base._1.rest);
const opacityRest = cssToken(
  '--admiral-color-neutral-base-opacity-rest',
  (theme) => theme.color.neutral.base.opacity.rest,
);
const invertedRest = cssToken(
  '--admiral-color-neutral-base-inverted-rest',
  (theme) => theme.color.neutral.base.inverted.rest,
);
const invisibleRest = cssToken(
  '--admiral-color-neutral-base-invisible-rest',
  (theme) => theme.color.neutral.base.invisible.rest,
);
const invisibleHover = cssToken(
  '--admiral-color-neutral-base-invisible-hover',
  (theme) => theme.color.neutral.base.invisible.hover,
);
const invisiblePress = cssToken(
  '--admiral-color-neutral-base-invisible-press',
  (theme) => theme.color.neutral.base.invisible.press,
);
const textRest = cssToken('--admiral-color-neutral-text-1-rest', (theme) => theme.color.neutral.text._1.rest);
const textInactive = cssToken('--admiral-color-neutral-text-2-rest', (theme) => theme.color.neutral.text._2.rest);
const textInverted = cssToken(
  '--admiral-color-neutral-text-inverted-rest',
  (theme) => theme.color.neutral.text.inverted.rest,
);
const textDisabled = cssToken(
  '--admiral-color-neutral-text-disable-rest',
  (theme) => theme.color.neutral.text.disable.rest,
);
const strokeRest = cssToken('--admiral-color-neutral-stroke-1-rest', (theme) => theme.color.neutral.stroke._1.rest);
const strokeFocus = cssToken('--admiral-color-neutral-stroke-2-focus', (theme) => theme.color.neutral.stroke._2.focus);
const shadow = cssToken('--admiral-shadow-shadow02', (theme) => theme.shadow.shadow02);
const radiusMedium = cssToken('--admiral-radius-medium', (theme) => theme.radius.medium);
const radiusRound = cssToken('--admiral-radius-round', (theme) => theme.radius.round);
const contentSwitcherRadius = css<Pick<StyledContentSwitcherItemProps, '$appearance'>>`
  border-radius: ${(props) => {
    if (props.$appearance === 'flat') return radiusRound(props);
    if (props.$appearance === 'simple') return 0;
    return radiusMedium(props);
  }};
`;

const selectionTransition = `${durationShort3} ${easingLinear}`;

const indicatorBackground = {
  flat: baseRest,
  ghost: opacityRest,
  ghostContrast: invertedRest,
  simple: invisibleRest,
};

const contentSwitcherContainer = css<StyledContentSwitcherContainerProps>`
  box-sizing: border-box;
  position: relative;
  isolation: isolate;
  display: inline-flex;
  align-items: stretch;
  ${contentSwitcherRadius}

  ${({ $adaptive }) =>
    $adaptive &&
    css`
      inline-size: 100%;
      min-inline-size: min-content;

      & > button[role='radio'] {
        flex: 1 1 0;
        min-inline-size: max-content;
      }
    `}
`;

export const StyledContentSwitcherSimple = styled.div<StyledContentSwitcherContainerProps>`
  ${contentSwitcherContainer}
  gap: ${({ $dimension }) => CONTENT_SWITCHER_DIMENSION_PARAMETERS[$dimension].simpleGap}px;
  min-height: ${({ $dimension }) => CONTENT_SWITCHER_DIMENSION_PARAMETERS[$dimension].iconSize}px;
  padding: 0;
  background-color: ${invisibleRest};
`;

export const StyledContentSwitcherAnimate = styled.div<StyledContentSwitcherAnimateProps>`
  ${contentSwitcherContainer}
  gap: 4px;
  min-height: ${({ $dimension }) => CONTENT_SWITCHER_DIMENSION_PARAMETERS[$dimension].minHeight}px;
  padding: ${({ $trackPadding }) => $trackPadding}px;
  background-color: ${(props) => (props.$appearance === 'flat' ? opacityRest : invisibleRest)(props)};

  &[data-outlined] {
    box-shadow: inset 0 0 0 1px ${strokeRest};
  }

  ${({ $appearance, $indicator, $trackPadding }) =>
    $indicator &&
    css`
      &::before {
        content: '';
        position: absolute;
        z-index: -1;
        inset-block: ${$trackPadding}px;
        left: 0;
        width: ${$indicator.width}px;
        transform: translateX(${$indicator.left}px);
        border-radius: inherit;
        pointer-events: none;
        background-color: ${indicatorBackground[$appearance]};
        box-shadow: ${$appearance === 'flat' ? shadow : 'none'};

        ${$indicator.animate &&
        css`
          @media (prefers-reduced-motion: no-preference) {
            transition:
              transform ${selectionTransition},
              width ${selectionTransition};
          }
        `}
      }

      & > button[aria-checked='true'] {
        background-color: transparent;
        box-shadow: none;
      }
    `}
`;

export const StyledContentSwitcherItem = styled.button<StyledContentSwitcherItemProps>`
  box-sizing: border-box;
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: none;
  gap: ${({ $dimension }) => CONTENT_SWITCHER_DIMENSION_PARAMETERS[$dimension].itemGap}px;
  padding: 0
    ${({ $appearance, $dimension }) => {
      const { flatItemPadding, ghostItemPadding } = CONTENT_SWITCHER_DIMENSION_PARAMETERS[$dimension];
      if ($appearance === 'simple') return 0;
      return $appearance === 'flat' ? flatItemPadding : ghostItemPadding;
    }}px;
  border: 0;
  ${contentSwitcherRadius}
  background-color: ${invisibleRest};
  color: ${textInactive};
  cursor: pointer;
  white-space: nowrap;
  ${({ $dimension }) => CONTENT_SWITCHER_DIMENSION_PARAMETERS[$dimension].typography}

  @media (prefers-reduced-motion: no-preference) {
    ${({ $appearance }) =>
      $appearance !== 'simple' &&
      css`
        transition: color ${selectionTransition};

        &:enabled[aria-checked='false'] {
          transition:
            background-color ${hoverPressLeaveTransition},
            color ${selectionTransition};
        }
      `}
  }

  &[aria-checked='true'] {
    color: ${(props) => (props.$appearance === 'ghostContrast' ? textInverted : textRest)(props)};
    ${({ $appearance, $dimension }) =>
      $appearance === 'simple'
        ? SIMPLE_SELECTED_TYPOGRAPHY[$dimension]
        : css`
            background-color: ${indicatorBackground[$appearance]};
            box-shadow: ${$appearance === 'flat' ? shadow : 'none'};
          `}
  }

  &:enabled[aria-checked='false'] {
    ${({ $appearance }) =>
      $appearance === 'simple'
        ? css`
            &:hover {
              color: ${textRest};
            }
          `
        : css`
            &:hover {
              background-color: ${invisibleHover};
            }

            &:active {
              background-color: ${invisiblePress};
            }
          `}
  }

  &:disabled {
    color: ${textDisabled};
    cursor: not-allowed;
  }

  &:focus-visible {
    z-index: 1;
    outline: 2px solid ${strokeFocus};
    outline-offset: 2px;
  }
`;

export const ContentSwitcherIcon = styled.span<Pick<StyledContentSwitcherItemProps, '$dimension'>>`
  display: inline-flex;
  flex: none;
  width: ${({ $dimension }) => CONTENT_SWITCHER_DIMENSION_PARAMETERS[$dimension].iconSize}px;
  height: ${({ $dimension }) => CONTENT_SWITCHER_DIMENSION_PARAMETERS[$dimension].iconSize}px;

  & > svg {
    width: 100%;
    height: 100%;
  }
`;
