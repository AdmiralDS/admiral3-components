import styled, { css } from 'styled-components';

import { CHECK_BOX_DIMENSION_PARAMETERS } from './constants';
import type { StyledCheckBoxProps } from './types';
import { hoverPressLeaveTransition } from '../../theme/animation';
import { cssToken } from '../../theme/cssToken';
import { SelectionControlNativeInput } from '../_internal/InputAtoms';

const backgroundRest = cssToken('--admiral-color-neutral-base-1-rest', (theme) => theme.color.neutral.base._1.rest);
const backgroundHover = cssToken('--admiral-color-neutral-base-1-hover', (theme) => theme.color.neutral.base._1.hover);
const backgroundPress = cssToken('--admiral-color-neutral-base-1-press', (theme) => theme.color.neutral.base._1.press);
const backgroundDisabled = cssToken(
  '--admiral-color-neutral-base-opacity-rest',
  (theme) => theme.color.neutral.base.opacity.rest,
);
const borderRest = cssToken('--admiral-color-neutral-stroke-2-rest', (theme) => theme.color.neutral.stroke._2.rest);
const borderDisabled = cssToken('--admiral-color-neutral-stroke-1-rest', (theme) => theme.color.neutral.stroke._1.rest);
const selectedRest = cssToken('--admiral-color-primary-base-1-rest', (theme) => theme.color.primary.base._1.rest);
const selectedHover = cssToken('--admiral-color-primary-base-1-hover', (theme) => theme.color.primary.base._1.hover);
const selectedPress = cssToken('--admiral-color-primary-base-1-press', (theme) => theme.color.primary.base._1.press);
const selectedDisabled = cssToken(
  '--admiral-color-primary-base-1-disable',
  (theme) => theme.color.primary.base._1.disable,
);
const errorColor = cssToken('--admiral-color-error-stroke-1-rest', (theme) => theme.color.error.stroke._1.rest);
const focusColor = cssToken('--admiral-color-primary-stroke-1-rest', (theme) => theme.color.primary.stroke._1.rest);
const textColor = cssToken('--admiral-color-neutral-text-1-rest', (theme) => theme.color.neutral.text._1.rest);
const textDisabled = cssToken(
  '--admiral-color-neutral-text-disable-rest',
  (theme) => theme.color.neutral.text.disable.rest,
);
const iconColor = cssToken(
  '--admiral-color-neutral-text-static-white-1',
  (theme) => theme.color.neutral.text.staticWhite._1,
);
const borderRadius = cssToken('--admiral-radius-small', (theme) => theme.radius.small);

export const StyledCheckBox = styled.label.attrs<
  StyledCheckBoxProps & {
    'data-dimension': string;
  }
>((props) => ({
  'data-dimension': props.$dimension,
}))<StyledCheckBoxProps>`
  display: flex;
  align-items: flex-start;
  position: relative;
  box-sizing: border-box;
  width: fit-content;
  color: ${({ $disabled }) => ($disabled ? textDisabled : textColor)};
  cursor: ${({ $disabled, $readOnly }) => ($disabled ? 'not-allowed' : $readOnly ? 'default' : 'pointer')};
  gap: ${CHECK_BOX_DIMENSION_PARAMETERS.m.gap}px;
  ${CHECK_BOX_DIMENSION_PARAMETERS.m.typography}

  &[data-dimension='s'] {
    gap: ${CHECK_BOX_DIMENSION_PARAMETERS.s.gap}px;
    ${CHECK_BOX_DIMENSION_PARAMETERS.s.typography}
  }

  &[data-dimension='xs'] {
    gap: ${CHECK_BOX_DIMENSION_PARAMETERS.xs.gap}px;
    ${CHECK_BOX_DIMENSION_PARAMETERS.xs.typography}
  }
`;

export const checkedMark = css`
  border-color: transparent;
  background: ${selectedRest};

  > svg {
    display: block;
  }
`;

export const hoverMark = css`
  background: ${backgroundHover};
`;

export const checkedHoverMark = css`
  background: ${selectedHover};
`;

export const pressMark = css`
  background: ${backgroundPress};
`;

export const checkedPressMark = css`
  background: ${selectedPress};
`;

export const disabledMark = css`
  border-color: ${borderDisabled};
  background: ${backgroundDisabled};
`;

export const checkedDisabledMark = css`
  border-color: transparent;
  background: ${selectedDisabled};
`;

export const CheckBoxMark = styled.span<{ $dimension: StyledCheckBoxProps['$dimension']; $error?: boolean }>`
  position: relative;
  box-sizing: border-box;
  flex: 0 0 auto;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 1px solid ${({ $error }) => ($error ? errorColor : borderRest)};
  border-radius: ${borderRadius};
  background: ${backgroundRest};
  color: ${iconColor};
  transition:
    background-color ${hoverPressLeaveTransition},
    border-color ${hoverPressLeaveTransition};
  pointer-events: none;
  width: ${({ $dimension }) => CHECK_BOX_DIMENSION_PARAMETERS[$dimension].controlSize}px;
  height: ${({ $dimension }) => CHECK_BOX_DIMENSION_PARAMETERS[$dimension].controlSize}px;

  > svg {
    display: none;
    flex: 0 0 auto;
    overflow: visible;
  }
`;

export const Control = styled(CheckBoxMark)`
  margin-block: ${({ $dimension }) => CHECK_BOX_DIMENSION_PARAMETERS[$dimension].controlMarginBlock}px;

  ${SelectionControlNativeInput}:checked + &,
  ${SelectionControlNativeInput}:indeterminate + & {
    ${checkedMark}
  }

  ${SelectionControlNativeInput}:not(:disabled):not([data-read-only]):hover + & {
    ${hoverMark}
  }

  ${SelectionControlNativeInput}:not(:disabled):not([data-read-only]):is(:checked, :indeterminate):hover + & {
    ${checkedHoverMark}
  }

  ${SelectionControlNativeInput}:not(:disabled):not([data-read-only]):active + & {
    ${pressMark}
  }

  ${SelectionControlNativeInput}:not(:disabled):not([data-read-only]):is(:checked, :indeterminate):active + & {
    ${checkedPressMark}
  }

  ${SelectionControlNativeInput}:is(:disabled, [data-read-only]) + & {
    ${disabledMark}
  }

  ${SelectionControlNativeInput}:is(:disabled, [data-read-only]):is(:checked, :indeterminate) + & {
    ${checkedDisabledMark}
  }

  ${SelectionControlNativeInput}:focus-visible + & {
    outline: 2px solid ${focusColor};
    outline-offset: 2px;
  }
`;
