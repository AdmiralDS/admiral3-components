import styled, { css } from 'styled-components';

import { ACCORDION_DIMENSION_PARAMETERS } from './constants';
import type { AccordionChevronPosition, AccordionDimension } from './types';
import {
  durationMedium2,
  durationShort4,
  easingAccelerateEmphasized,
  easingDecelerateEmphasized,
  hoverPressLeaveTransition,
} from '../../theme/animation';
import { cssToken } from '../../theme/cssToken';

const openingTiming = `${durationMedium2} ${easingDecelerateEmphasized}`;
const closingTiming = `${durationShort4} ${easingAccelerateEmphasized}`;

const textColor = cssToken('--admiral-color-neutral-text-1-rest', (theme) => theme.color.neutral.text._1.rest);
const chevronColor = cssToken('--admiral-color-neutral-text-2-rest', (theme) => theme.color.neutral.text._2.rest);
const disabledChevronColor = cssToken(
  '--admiral-color-neutral-text-disable-rest',
  (theme) => theme.color.neutral.text.disable.rest,
);
const strokeColor = cssToken('--admiral-color-neutral-stroke-1-rest', (theme) => theme.color.neutral.stroke._1.rest);
const focusColor = cssToken('--admiral-color-primary-stroke-1-rest', (theme) => theme.color.primary.stroke._1.rest);
const radius = cssToken('--admiral-radius-medium', (theme) => theme.radius.medium);

const baseRest = cssToken('--admiral-color-neutral-base-1-rest', (theme) => theme.color.neutral.base._1.rest);
const baseHover = cssToken('--admiral-color-neutral-base-1-hover', (theme) => theme.color.neutral.base._1.hover);
const basePress = cssToken('--admiral-color-neutral-base-1-press', (theme) => theme.color.neutral.base._1.press);
const flatRest = cssToken(
  '--admiral-color-neutral-base-opacity-subtle-rest',
  (theme) => theme.color.neutral.base.opacitySubtle.rest,
);
const flatHover = cssToken(
  '--admiral-color-neutral-base-opacity-subtle-hover',
  (theme) => theme.color.neutral.base.opacitySubtle.hover,
);
const flatPress = cssToken(
  '--admiral-color-neutral-base-opacity-subtle-press',
  (theme) => theme.color.neutral.base.opacitySubtle.press,
);

const horizontalLine = css`
  content: '';
  position: absolute;
  inset-inline: 0;
  height: 1px;
  background-color: ${strokeColor};
  pointer-events: none;
`;

export const StyledAccordionItem = styled.div`
  position: relative;
  min-width: 0;
`;

export const Title = styled.h3`
  margin: 0;
`;

export const TitleContent = styled.span`
  flex: 1;
  min-width: 0;
  overflow-wrap: anywhere;
`;

const triggerSize = (dimension: AccordionDimension) => {
  const { headingTypography, minHeight, paddingBlock, paddingInline, chevronGap, chevronSize } =
    ACCORDION_DIMENSION_PARAMETERS[dimension];

  return css`
    ${headingTypography}
    min-height: ${minHeight}px;
    padding: ${paddingBlock}px ${paddingInline}px;
    gap: ${chevronGap}px;

    > svg {
      width: ${chevronSize}px;
      height: ${chevronSize}px;
    }
  `;
};

const panelContentSize = (dimension: AccordionDimension) => {
  const { panelTypography, paddingInline, panelPaddingBottom } = ACCORDION_DIMENSION_PARAMETERS[dimension];

  return css`
    ${panelTypography}
    padding: 0 ${paddingInline}px ${panelPaddingBottom}px;
  `;
};

export const Trigger = styled.button<{ $chevronPosition: AccordionChevronPosition }>`
  box-sizing: border-box;
  display: flex;
  align-items: center;
  width: 100%;
  margin: 0;
  border: 0;
  text-align: start;
  color: ${textColor};
  background-color: ${baseRest};
  cursor: pointer;
  transition: background-color ${hoverPressLeaveTransition};

  ${triggerSize('m')}

  > svg {
    order: ${({ $chevronPosition }) => ($chevronPosition === 'left' ? -1 : 0)};
    flex: none;
    color: ${chevronColor};
    transition: transform ${closingTiming};

    @media (prefers-reduced-motion: reduce) {
      transition: none;
    }
  }

  &:enabled:hover {
    background-color: ${baseHover};
  }

  &:enabled:active {
    background-color: ${basePress};
  }

  &:focus-visible {
    outline: 2px solid ${focusColor};
    outline-offset: -2px;
  }

  &[aria-expanded='true'] > svg {
    transform: rotate(180deg);

    @media (prefers-reduced-motion: no-preference) {
      transition: transform ${openingTiming};
    }
  }

  &:disabled {
    cursor: not-allowed;

    > svg {
      color: ${disabledChevronColor};
    }
  }
`;

export const Collapse = styled.div`
  overflow: hidden;

  &[inert] {
    max-height: 0;
    visibility: hidden;
  }

  @media (prefers-reduced-motion: no-preference) {
    display: grid;
    grid-template-rows: minmax(0, 1fr);
    transition:
      grid-template-rows ${openingTiming},
      visibility ${openingTiming};

    &[inert] {
      max-height: none;
      grid-template-rows: minmax(0, 0fr);
      transition:
        grid-template-rows ${closingTiming},
        visibility ${closingTiming};
    }
  }
`;

export const CollapseContent = styled.div<{ $contentMaxHeight: number | string }>`
  box-sizing: border-box;
  max-height: ${({ $contentMaxHeight }) =>
    typeof $contentMaxHeight === 'number' ? `${$contentMaxHeight}px` : $contentMaxHeight};
  overflow-y: auto;
  color: ${textColor};
  background-color: ${baseRest};
  overflow-wrap: anywhere;

  @media (prefers-reduced-motion: no-preference) {
    height: max-content;
  }

  ${panelContentSize('m')}
`;

export const StyledAccordion = styled.div<{ $gap: number }>`
  display: flex;
  flex-direction: column;
  position: relative;
  min-width: 0;
  isolation: isolate;

  &[data-dimension='s'] {
    > ${StyledAccordionItem} > ${Title} > ${Trigger} {
      ${triggerSize('s')}
    }

    > ${StyledAccordionItem} > ${Collapse} > ${CollapseContent} {
      ${panelContentSize('s')}
    }
  }

  &[data-appearance='flat'] {
    > ${StyledAccordionItem} > ${Title} > ${Trigger} {
      background-color: ${flatRest};

      &:enabled:hover {
        background-color: ${flatHover};
      }

      &:enabled:active {
        background-color: ${flatPress};
      }
    }

    > ${StyledAccordionItem} > ${Collapse} > ${CollapseContent} {
      background-color: ${flatRest};
    }
  }

  &[data-appearance='ghost'],
  &[data-appearance='flat'] {
    gap: ${({ $gap }) => $gap}px;

    > ${StyledAccordionItem} {
      overflow: clip;
      border-radius: ${radius};
    }
  }

  &[data-appearance='standard'] {
    > ${StyledAccordionItem}::after {
      ${horizontalLine}
      inset-block-end: 0;
    }

    &::before {
      ${horizontalLine}
      inset-block-start: 0;
      z-index: 1;
    }
  }

  &[data-appearance='outlined'] {
    overflow: clip;
    border-radius: ${radius};

    > ${StyledAccordionItem}:not(:last-child)::after {
      ${horizontalLine}
      inset-block-end: 0;
    }

    &::after {
      content: '';
      position: absolute;
      inset: 0;
      border: 1px solid ${strokeColor};
      border-radius: inherit;
      pointer-events: none;
    }
  }
`;
