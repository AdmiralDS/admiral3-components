import { forwardRef } from 'react';
import type { ForwardRefExoticComponent, KeyboardEvent, PropsWithoutRef, RefAttributes } from 'react';

import { AccordionItem } from './AccordionItem';
import { ACCORDION_DEFAULT_GAP } from './constants';
import { StyledAccordion } from './style';
import type { AccordionProps } from './types';
import { isTabbable } from '../../utils/tabbableElements';

type AccordionCompound = ForwardRefExoticComponent<PropsWithoutRef<AccordionProps> & RefAttributes<HTMLDivElement>> & {
  Item: typeof AccordionItem;
};

const accordionSelector = '[data-accordion]';
const triggerSelector = 'button[data-accordion-trigger]';

const focusAccordionHeader = (event: KeyboardEvent<HTMLDivElement>) => {
  const { currentTarget: accordion, key, target } = event;
  if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
  if (key !== 'ArrowDown' && key !== 'ArrowUp' && key !== 'Home' && key !== 'End') return;

  const ownerWindow = accordion.ownerDocument.defaultView;
  if (
    !ownerWindow ||
    !(target instanceof ownerWindow.HTMLButtonElement) ||
    !target.matches(triggerSelector) ||
    target.closest(accordionSelector) !== accordion
  )
    return;

  const triggers = Array.from(accordion.querySelectorAll<HTMLButtonElement>(triggerSelector)).filter(
    (trigger) => trigger.closest(accordionSelector) === accordion && isTabbable(trigger),
  );
  const index = triggers.indexOf(target);
  if (index === -1) return;

  const nextIndex = {
    ArrowDown: index + 1,
    ArrowUp: index - 1,
    Home: 0,
    End: triggers.length - 1,
  }[key];
  event.preventDefault();
  triggers[nextIndex]?.focus();
};

/** Группа независимо раскрываемых секций. */
export const Accordion = forwardRef<HTMLDivElement, AccordionProps>(
  ({ children, dimension = 'm', appearance = 'standard', gap = ACCORDION_DEFAULT_GAP, onKeyDown, ...props }, ref) => {
    return (
      <StyledAccordion
        {...props}
        ref={ref}
        data-accordion=""
        data-appearance={appearance}
        data-dimension={dimension}
        $gap={gap}
        onKeyDown={(event) => {
          onKeyDown?.(event);
          focusAccordionHeader(event);
        }}
      >
        {children}
      </StyledAccordion>
    );
  },
) as AccordionCompound;

Accordion.Item = AccordionItem;
Accordion.displayName = 'Accordion';
