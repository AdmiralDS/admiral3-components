import styled, { css } from 'styled-components';

import { TREE_ITEM_DIMENSION_PARAMETERS } from './constants';
import type { TreeItemProps } from './types';
import { hoverPressLeaveTransition } from '../../../theme/animation';
import { cssToken } from '../../../theme/cssToken';
import { CHECK_BOX_DIMENSION_PARAMETERS } from '../../CheckBox/constants';
import {
  CheckBoxMark,
  checkedDisabledMark,
  checkedHoverMark,
  checkedMark,
  checkedPressMark,
  disabledMark,
  hoverMark,
  pressMark,
} from '../../CheckBox/style';

type Dimension = NonNullable<TreeItemProps['dimension']>;

const rowRest = cssToken(
  '--admiral-color-neutral-base-invisible-rest',
  (theme) => theme.color.neutral.base.invisible.rest,
);
const rowHover = cssToken(
  '--admiral-color-neutral-base-invisible-hover',
  (theme) => theme.color.neutral.base.invisible.hover,
);
const rowPress = cssToken(
  '--admiral-color-neutral-base-invisible-press',
  (theme) => theme.color.neutral.base.invisible.press,
);
const rowSelected = cssToken(
  '--admiral-color-neutral-base-invisible-focus',
  (theme) => theme.color.neutral.base.invisible.focus,
);
const text = cssToken('--admiral-color-neutral-text-1-rest', (theme) => theme.color.neutral.text._1.rest);
const disabledText = cssToken(
  '--admiral-color-neutral-text-disable-rest',
  (theme) => theme.color.neutral.text.disable.rest,
);
const icon = cssToken('--admiral-color-neutral-text-2-rest', (theme) => theme.color.neutral.text._2.rest);
const iconHover = cssToken('--admiral-color-neutral-text-2-hover', (theme) => theme.color.neutral.text._2.hover);
const iconPress = cssToken('--admiral-color-neutral-text-2-press', (theme) => theme.color.neutral.text._2.press);
const focus = cssToken('--admiral-color-primary-stroke-1-rest', (theme) => theme.color.primary.stroke._1.rest);

export const TreeItemLabel = styled.span`
  flex: 1;
  min-inline-size: 0;
  margin-block: var(--tree-item-label-padding);
  overflow-wrap: anywhere;
`;

const iconSlot = css`
  display: grid;
  flex: 0 0 var(--tree-item-icon-size);
  inline-size: var(--tree-item-icon-size);
  min-block-size: var(--tree-item-icon-size);
  place-items: center;
  color: ${icon};

  > svg {
    inline-size: var(--tree-item-icon-size);
    block-size: var(--tree-item-icon-size);
  }
`;

export const TreeItemIcon = styled.span`
  ${iconSlot}
`;

export const TreeItemChevronGlyph = styled.span`
  position: relative;
  inline-size: var(--tree-item-icon-size);
  block-size: var(--tree-item-icon-size);
  overflow: hidden;

  /* Логический край выбирает видимую половину полосы при смене CSS direction. */
  > span {
    position: absolute;
    inset-block-start: 0;
    inset-inline-start: 0;
    inline-size: 200%;
  }

  > span > svg {
    position: absolute;
    top: 0;
    left: 0;
    inline-size: var(--tree-item-icon-size);
    block-size: var(--tree-item-icon-size);

    &:last-child {
      right: 0;
      left: auto;
      transform: scaleX(-1);
    }
  }
`;

export const TreeItemChevron = styled.button.attrs({ type: 'button' })`
  ${iconSlot}
  position: relative;
  box-sizing: border-box;
  border: 0;
  padding: 0;
  background: transparent;
  cursor: pointer;
  transition: color ${hoverPressLeaveTransition};

  &::before {
    position: absolute;
    inset-block-start: 50%;
    inset-inline-start: 0;
    inline-size: max(100%, 24px);
    block-size: max(100%, 24px);
    transform: translateY(-50%);
    content: '';
  }

  &:hover {
    color: ${iconHover};
  }

  &:active {
    color: ${iconPress};
  }
`;

export const TreeItemMark = styled(CheckBoxMark)<{ $checked: boolean; $disabled: boolean }>`
  ${({ $checked }) => $checked && checkedMark}
  ${({ $disabled }) => $disabled && disabledMark}
  ${({ $checked, $disabled }) => $checked && $disabled && checkedDisabledMark}
  align-self: flex-start;
  margin-block-start: ${({ $dimension }) => CHECK_BOX_DIMENSION_PARAMETERS[$dimension].controlMarginBlock}px;
`;

export const TreeItemContent = styled.span`
  display: flex;
  flex: 1;
  align-items: flex-start;
  min-inline-size: 0;
  gap: var(--tree-item-content-gap);
`;

export const TreeItemRow = styled.div<{
  $dimension: Dimension;
  $variant: NonNullable<TreeItemProps['variant']>;
}>`
  --tree-item-icon-size: ${({ $dimension }) => TREE_ITEM_DIMENSION_PARAMETERS[$dimension].icon}px;
  --tree-item-indent: ${({ $dimension }) => TREE_ITEM_DIMENSION_PARAMETERS[$dimension].indent}px;
  --tree-item-gap: calc(var(--tree-item-indent) - var(--tree-item-icon-size));
  --tree-item-check-gap: ${({ $dimension }) => TREE_ITEM_DIMENSION_PARAMETERS[$dimension].checkGap}px;
  --tree-item-label-padding: ${({ $dimension, $variant }) =>
    $variant === 'body' ? TREE_ITEM_DIMENSION_PARAMETERS[$dimension].bodyPadding : 0}px;
  --tree-item-focus-width: 2px;
  --tree-item-focus-offset: 2px;
  --tree-item-focus-space: calc(var(--tree-item-focus-width) + var(--tree-item-focus-offset));
  --tree-item-content-gap: var(--tree-item-gap);
  --tree-item-icon-space: 0px;
  --tree-item-check-space: 0px;
  --tree-item-fixed-space: calc(
    var(--tree-item-indent) + var(--tree-item-icon-space) + var(--tree-item-check-space) + var(--tree-item-focus-space)
  );

  box-sizing: border-box;
  display: flex;
  align-items: flex-start;
  gap: var(--tree-item-gap);
  min-inline-size: 0;
  max-inline-size: 100%;
  min-block-size: ${({ $dimension }) => TREE_ITEM_DIMENSION_PARAMETERS[$dimension].height}px;
  padding-block: ${({ $dimension }) => TREE_ITEM_DIMENSION_PARAMETERS[$dimension].padding}px;
  padding-inline-start: min(
    calc(var(--tree-item-depth) * var(--tree-item-indent)),
    max(0px, calc(100% - var(--tree-item-fixed-space) - 4em))
  );
  padding-inline-end: var(--tree-item-focus-space);
  overflow-x: clip;
  color: ${text};
  background: ${rowRest};
  transition: background-color ${hoverPressLeaveTransition};
  ${({ $dimension, $variant }) => TREE_ITEM_DIMENSION_PARAMETERS[$dimension][$variant]}

  &:has(> ${TreeItemContent} > ${TreeItemIcon}) {
    --tree-item-icon-space: calc(var(--tree-item-icon-size) + var(--tree-item-content-gap));
  }

  &:has(> ${TreeItemContent}[data-checkable]) {
    --tree-item-content-gap: var(--tree-item-check-gap);
    --tree-item-check-space: calc(
      ${({ $dimension }) => CHECK_BOX_DIMENSION_PARAMETERS[$dimension].controlSize}px + var(--tree-item-content-gap)
    );
  }

  &:is([data-action-enabled], [data-focus-only]):not([aria-selected='true'], [data-highlighted]):hover {
    background: ${rowHover};
  }

  &[data-action-enabled]:hover:not(:has(> ${TreeItemChevron}:hover)) {
    ${TreeItemMark} {
      ${hoverMark}
    }

    &[aria-checked='true'] ${TreeItemMark}, &[aria-checked='mixed'] ${TreeItemMark} {
      ${checkedHoverMark}
    }
  }

  &[data-action-enabled]:active:not(:has(> ${TreeItemChevron}:hover)) {
    &:not([aria-selected='true'], [data-highlighted]) {
      background: ${rowPress};
    }

    ${TreeItemMark} {
      ${pressMark}
    }

    &[aria-checked='true'] ${TreeItemMark}, &[aria-checked='mixed'] ${TreeItemMark} {
      ${checkedPressMark}
    }
  }

  &[data-focus-only]:active:not(:has(> ${TreeItemChevron}:hover)) {
    background: ${rowPress};
  }

  &[data-action-enabled] {
    cursor: pointer;
  }

  &[aria-selected='true'],
  &[data-highlighted] {
    background: ${rowSelected};
  }

  &[data-action-disabled] {
    color: ${disabledText};
    cursor: not-allowed;

    ${TreeItemContent} > ${TreeItemIcon} {
      color: ${disabledText};
    }
  }

  &:focus-visible {
    outline: none;

    ${TreeItemLabel} {
      outline: var(--tree-item-focus-width) solid ${focus};
      outline-offset: var(--tree-item-focus-offset);
    }
  }
`;
