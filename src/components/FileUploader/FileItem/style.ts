import { typographyTextStyles } from '@admiral-ds/admiral3-tokens';
import styled, { css, keyframes } from 'styled-components';

import { FILE_ITEM_DIMENSION_PARAMETERS, FILE_ITEM_LAYOUT, FILE_ITEM_PROGRESS } from './constants';
import type { FileItemDimension } from './types';
import { durationMedium2, easingLinear } from '../../../theme/animation';
import { cssToken } from '../../../theme/cssToken';
import { IconPlacement } from '../../_internal/IconPlacement';

const background = cssToken(
  '--admiral-color-neutral-base-opacity-subtle-rest',
  (theme) => theme.color.neutral.base.opacitySubtle.rest,
);
const focus = cssToken('--admiral-color-primary-stroke-1-rest', (theme) => theme.color.primary.stroke._1.rest);
const text = cssToken('--admiral-color-neutral-text-1-rest', (theme) => theme.color.neutral.text._1.rest);
const secondary = cssToken('--admiral-color-neutral-text-2-rest', (theme) => theme.color.neutral.text._2.rest);
const muted = cssToken('--admiral-color-neutral-text-3-rest', (theme) => theme.color.neutral.text._3.rest);
const errorText = cssToken('--admiral-color-error-text-1-rest', (theme) => theme.color.error.text._1.rest);
const progress = cssToken(
  '--admiral-color-neutral-stroke-hardest-rest',
  (theme) => theme.color.neutral.stroke.hardest.rest,
);
const errorProgress = cssToken('--admiral-color-error-stroke-1-rest', (theme) => theme.color.error.stroke._1.rest);
const radius = cssToken('--admiral-radius-medium', (theme) => theme.radius.medium);
const bodyShort = typographyTextStyles['Body/Body 2 Short'];
const bodyLong = typographyTextStyles['Body/Body 2 Long'];

export const StyledFileItem = styled.div`
  min-width: 0;

  &:focus-visible {
    outline: none;
  }
`;

export const ItemContent = styled.div<{ $dimension: FileItemDimension }>`
  position: relative;
  isolation: isolate;
  display: flex;
  align-items: center;
  box-sizing: border-box;
  border-radius: ${radius};
  background: ${background};
  color: ${text};

  ${StyledFileItem}:focus-visible > & {
    outline: ${FILE_ITEM_LAYOUT.focusOutlineWidth}px solid ${focus};
  }

  ${({ $dimension }) => {
    const { minHeight, gap, detailsGap, padding, thumbnailSize } = FILE_ITEM_DIMENSION_PARAMETERS[$dimension];

    return css`
      min-height: ${minHeight}px;
      gap: ${gap}px;
      padding: ${padding};
      --file-item-details-gap: ${detailsGap}px;
      --file-item-thumbnail-size: ${thumbnailSize}px;
      ${$dimension === 'l' ? bodyShort : bodyLong}
    `;
  }}

  &[data-status='queue'] {
    color: ${muted};
  }
`;

export const ItemThumbnail = styled.span`
  display: block;
  flex-shrink: 0;
  width: var(--file-item-thumbnail-size);
  height: var(--file-item-thumbnail-size);
  color: ${secondary};

  > svg,
  > img {
    display: block;
    width: 100%;
    height: 100%;
  }

  > img {
    object-fit: cover;
    border-radius: ${radius};
  }
`;

export const ItemDetails = styled.span`
  display: flex;
  align-items: baseline;
  flex: 1;
  gap: var(--file-item-details-gap);
  min-width: 0;

  ${ItemContent}[data-dimension='l'] & {
    display: grid;
  }
`;

export const ItemName = styled.span`
  flex: 1;
  display: block;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
`;

export const ItemMeta = styled.span`
  flex-shrink: 0;
  overflow: hidden;
  text-overflow: ellipsis;

  ${ItemContent}[data-dimension='m'] & {
    max-width: 50%;
  }
  white-space: nowrap;
  color: ${secondary};

  ${ItemContent}[data-status='queue'] & {
    color: inherit;
  }
`;

export const ItemActions = styled.div`
  display: flex;
  flex-shrink: 0;
  gap: inherit;
`;

const plainButton = css`
  appearance: none;
  border: 0;
  padding: 0;
  background: transparent;
  cursor: pointer;
`;

export const ItemPreview = styled.button`
  ${plainButton}
  display: flex;
  align-items: center;
  gap: inherit;
  flex: 1;
  min-width: 0;
  color: inherit;
  font: inherit;
  text-align: start;

  &:disabled {
    cursor: not-allowed;
  }

  &:focus-visible {
    outline: none;
  }

  &:focus-visible::after {
    content: '';
    position: absolute;
    inset: 0;
    border-radius: ${radius};
    outline: ${FILE_ITEM_LAYOUT.focusOutlineWidth}px solid ${focus};
    pointer-events: none;
  }
`;

export const ItemAction = styled(IconPlacement)`
  > svg {
    width: 100%;
    height: auto;
  }
`;

const indeterminateProgress = keyframes`
  from { inset-inline-start: calc(0% - var(--file-item-progress-width)); }
  to { inset-inline-start: 100%; }
`;

export const ItemProgressClip = styled.div.attrs<{ $value?: number; $error: boolean }>(({ $value, style }) => {
  const width = $value === undefined ? FILE_ITEM_PROGRESS.indeterminateWidth : Math.min(100, Math.max(0, $value || 0));

  return { style: { ...style, '--file-item-progress-width': `${width}%` } };
})`
  position: absolute;
  inset: 0;
  overflow: hidden;
  border-radius: inherit;
  pointer-events: none;

  &::before {
    content: '';
    position: absolute;
    inset-inline-start: 0;
    inset-block-end: 0;
    width: var(--file-item-progress-width);
    height: ${FILE_ITEM_PROGRESS.height}px;
    background-color: ${({ $error }) => ($error ? errorProgress : progress)};
    transition: width ${durationMedium2} ${easingLinear};

    ${({ $value }) =>
      $value === undefined &&
      css`
        inset-inline-start: calc((100% - var(--file-item-progress-width)) / 2);
        animation: ${indeterminateProgress} ${FILE_ITEM_PROGRESS.indeterminateDuration} ${easingLinear} infinite;
      `}

    @media (prefers-reduced-motion: reduce) {
      animation: none;
      transition: none;
    }
  }
`;

export const ItemProgress = styled.progress`
  position: absolute;
  opacity: 0;
`;

export const ItemError = styled.div`
  ${bodyShort}
  margin-block-start: ${FILE_ITEM_LAYOUT.errorGap}px;
  color: ${errorText};
  overflow-wrap: anywhere;
`;
