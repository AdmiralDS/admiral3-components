import { typographyTextStyles } from '@admiral-ds/admiral3-tokens';
import styled, { css } from 'styled-components';

import { FILE_INPUT_LAYOUT } from './constants';
import { hoverPressLeaveTransition } from '../../../theme/animation';
import { cssToken } from '../../../theme/cssToken';

const background = cssToken(
  '--admiral-color-neutral-base-opacity-subtle-rest',
  (theme) => theme.color.neutral.base.opacitySubtle.rest,
);
const hover = cssToken(
  '--admiral-color-neutral-base-opacity-subtle-hover',
  (theme) => theme.color.neutral.base.opacitySubtle.hover,
);
const press = cssToken(
  '--admiral-color-neutral-base-opacity-subtle-press',
  (theme) => theme.color.neutral.base.opacitySubtle.press,
);
const transparent = cssToken(
  '--admiral-color-neutral-base-invisible-rest',
  (theme) => theme.color.neutral.base.invisible.rest,
);
const border = cssToken('--admiral-color-neutral-stroke-2-rest', (theme) => theme.color.neutral.stroke._2.rest);
const focus = cssToken('--admiral-color-primary-stroke-1-rest', (theme) => theme.color.primary.stroke._1.rest);
const secondary = cssToken('--admiral-color-neutral-text-2-rest', (theme) => theme.color.neutral.text._2.rest);
const disabledText = cssToken(
  '--admiral-color-neutral-text-disable-rest',
  (theme) => theme.color.neutral.text.disable.rest,
);
const radius = cssToken('--admiral-radius-medium', (theme) => theme.radius.medium);
const bodyLong = typographyTextStyles['Body/Body 2 Long'];

export const NativeFileInput = styled.input<{ $customFileInput: boolean }>`
  position: absolute;
  opacity: 0;
  margin: 0;

  ${({ $customFileInput }) =>
    $customFileInput
      ? css`
          inset-inline-start: 0;
          inset-block-end: 0;
          width: ${FILE_INPUT_LAYOUT.hiddenInputSize}px;
          height: ${FILE_INPUT_LAYOUT.hiddenInputSize}px;
        `
      : css`
          inset: 0;
          width: 100%;
          height: 100%;
          cursor: pointer;

          &:disabled {
            pointer-events: none;
          }

          &::file-selector-button {
            cursor: inherit;
          }
        `}
`;

const dropArea = css<{ $dragOver: boolean }>`
  box-sizing: border-box;
  min-width: ${FILE_INPUT_LAYOUT.dropAreaMinWidth}px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: ${FILE_INPUT_LAYOUT.dropAreaGap}px;
  padding: ${FILE_INPUT_LAYOUT.dropAreaPadding}px;
  border: ${FILE_INPUT_LAYOUT.dropAreaBorderWidth}px dashed ${border};
  background: ${({ $dragOver }) => ($dragOver ? hover : background)};
  color: ${secondary};
  text-align: center;
  overflow-wrap: anywhere;
  transition: background-color ${hoverPressLeaveTransition};
  ${bodyLong}

  > svg {
    display: block;
    flex: none;
    width: ${FILE_INPUT_LAYOUT.iconSize}px;
    height: ${FILE_INPUT_LAYOUT.iconSize}px;
  }

  &:hover {
    background: ${hover};
  }

  &:active {
    background: ${press};
  }

  &:has(${NativeFileInput}:focus-visible) {
    border-color: transparent;
    outline-offset: -${FILE_INPUT_LAYOUT.focusOutlineWidth}px;
  }

  &:has(${NativeFileInput}:disabled) {
    cursor: not-allowed;
    background: ${transparent};
    color: ${disabledText};
  }
`;

export const FileInputRoot = styled.div<{ $customFileInput: boolean; $dragOver: boolean }>`
  position: relative;
  border-radius: ${radius};

  &:has(${NativeFileInput}:focus-visible) {
    outline: ${FILE_INPUT_LAYOUT.focusOutlineWidth}px solid ${focus};
  }

  ${({ $customFileInput }) =>
    $customFileInput
      ? css`
          width: fit-content;
        `
      : dropArea}
`;
