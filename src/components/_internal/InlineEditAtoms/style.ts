import { textStyles } from '@admiral-ds/admiral3-tokens';
import styled, { css } from 'styled-components';

import { INLINE_EDIT_DIMENSION_PARAMETERS } from './constants';
import type { InlineEditSlotStyleProps, InlineEditStyleProps } from './types';
import { cssToken } from '../../../theme/cssToken';
import { MOBILE_BREAKPOINT } from '../../../utils/breakpoints';
import { Button } from '../../Button';
import { IconPlacement } from '../IconPlacement';
import { StyledBaseInputBorder, StyledBaseInputContainer, type BaseInputStatus } from '../InputAtoms';

const text = cssToken('--admiral-color-neutral-text-1-rest', (theme) => theme.color.neutral.text._1.rest);
const secondary = cssToken('--admiral-color-neutral-text-2-rest', (theme) => theme.color.neutral.text._2.rest);
const hover = cssToken('--admiral-color-neutral-text-2-hover', (theme) => theme.color.neutral.text._2.hover);
const fieldFocus = cssToken('--admiral-color-neutral-stroke-2-focus', (theme) => theme.color.neutral.stroke._2.focus);

const descriptionColorByStatus = {
  error: cssToken('--admiral-color-error-text-1-rest', (theme) => theme.color.error.text._1.rest),
  success: cssToken('--admiral-color-success-text-1-rest', (theme) => theme.color.success.text._1.rest),
};

export const inlineEditTypography = css<InlineEditStyleProps>`
  ${({ $dimension, $bold }) => INLINE_EDIT_DIMENSION_PARAMETERS[$dimension][$bold ? 'bold' : 'regular']}
`;

export const InlineEditContainer = styled.div<
  InlineEditStyleProps & InlineEditSlotStyleProps & { $editing: boolean; $editWidth: React.CSSProperties['width'] }
>`
  box-sizing: border-box;
  display: inline-flex;
  flex-direction: column;
  align-items: stretch;
  min-width: 0;
  max-width: 100%;
  width: ${({ $editing, $editWidth }) =>
    $editing ? (typeof $editWidth === 'number' ? `${$editWidth}px` : $editWidth) : 'fit-content'};
  ${({ $editing }) =>
    $editing &&
    css`
      @media (width < ${MOBILE_BREAKPOINT}px) {
        width: 100%;
      }
    `}
  gap: ${({ $dimension }) => INLINE_EDIT_DIMENSION_PARAMETERS[$dimension].labelGap}px;
  ${({ $cssMixin }) => $cssMixin}
`;

export const InlineEditLabel = styled.label<InlineEditStyleProps>`
  ${({ $dimension }) => ($dimension === 'xs' ? textStyles.caption.caption1 : textStyles.body.body2Short)}
  color: ${secondary};
  overflow-wrap: anywhere;
`;

export const InlineEditDescription = styled.div<InlineEditStyleProps & { $status?: BaseInputStatus }>`
  ${({ $dimension }) => ($dimension === 'xs' ? textStyles.caption.caption1 : textStyles.body.body2Short)}
  color: ${({ $status }) => ($status ? descriptionColorByStatus[$status] : secondary)};
  overflow-wrap: anywhere;
`;

export const InlineEditEditButton = styled(IconPlacement)<
  InlineEditSlotStyleProps & Pick<InlineEditStyleProps, '$dimension'>
>`
  margin-block-start: ${({ $dimension }) => ($dimension === 'l' || $dimension === 'xl' ? 2 : 0)}px;
  color: ${secondary};

  ${({ $dimension }) =>
    $dimension === 'xl' &&
    css`
      width: ${INLINE_EDIT_DIMENSION_PARAMETERS.xl.iconSize}px;
      height: ${INLINE_EDIT_DIMENSION_PARAMETERS.xl.iconSize}px;
    `}

  > svg {
    width: 100%;
    height: 100%;
  }

  &&:not(:disabled):active svg {
    color: inherit;
  }

  ${({ $cssMixin }) => $cssMixin}
`;

export const InlineEditPreview = styled.div<InlineEditStyleProps & { $multiline: boolean; $editable: boolean }>`
  ${inlineEditTypography}
  box-sizing: border-box;
  display: flex;
  align-items: flex-start;
  min-width: 0;
  min-height: ${({ $dimension }) => INLINE_EDIT_DIMENSION_PARAMETERS[$dimension].height}px;
  gap: ${({ $dimension }) => INLINE_EDIT_DIMENSION_PARAMETERS[$dimension].gap}px;
  padding: ${({ $dimension }) => INLINE_EDIT_DIMENSION_PARAMETERS[$dimension].padding}px 0;
  color: ${text};
  text-align: start;

  > span {
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: ${({ $multiline }) => ($multiline ? 'pre-wrap' : 'nowrap')};
    overflow-wrap: anywhere;
    cursor: ${({ $editable }) => ($editable ? 'pointer' : 'not-allowed')};
  }

  &:hover > ${InlineEditEditButton}:not(:disabled) {
    color: ${hover};

    svg {
      color: inherit;
    }
  }
`;

export const InlineEditActionButton = styled(Button)<InlineEditSlotStyleProps>`
  flex-shrink: 0;

  && {
    ${({ $cssMixin }) => $cssMixin}
  }
`;

export const InlineEditField = styled.div`
  flex: 1 1 auto;
  min-width: 0;
`;

export const InlineEditRow = styled.div`
  display: flex;
  min-width: 0;
  align-items: flex-start;
  gap: 4px;

  &&&:has(> button:focus-visible)
    > ${InlineEditField}
    ${StyledBaseInputContainer}:not([data-disabled]):not([data-read-only]) {
    ${StyledBaseInputBorder} {
      border-width: 2px;
    }

    &:not([data-status]) ${StyledBaseInputBorder} {
      border-color: ${fieldFocus};
    }
  }
`;

export const inlineEditEditableStyles = css<InlineEditStyleProps>`
  && {
    ${inlineEditTypography}
    --admiral-input-padding-block: ${({ $dimension }) => INLINE_EDIT_DIMENSION_PARAMETERS[$dimension].padding}px;
  }
`;
