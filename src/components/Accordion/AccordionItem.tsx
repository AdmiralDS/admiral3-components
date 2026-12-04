import { forwardRef, useEffect, useId, useRef, useState } from 'react';

import { SystemChevronDownOutline } from '@admiral-ds/admiral3-icons';

import { Title, TitleContent, Collapse, CollapseContent, StyledAccordionItem, Trigger } from './style';
import type { AccordionItemProps } from './types';
import { hasSlotContent } from '../../utils/hasSlotContent';

/** Секция аккордеона с заголовком и раскрываемой панелью. */
export const AccordionItem = forwardRef<HTMLDivElement, AccordionItemProps>(
  (
    {
      title,
      chevronPosition = 'right',
      disabled,
      expanded,
      defaultExpanded = false,
      contentMaxHeight = '100vh',
      onExpandedChange,
      children,
      ...props
    },
    ref,
  ) => {
    const [internalExpanded, setInternalExpanded] = useState(defaultExpanded);
    const isExpanded = expanded ?? internalExpanded;
    const id = useId();
    const triggerId = `${id}-trigger`;
    const panelId = `${id}-panel`;
    const triggerRef = useRef<HTMLButtonElement>(null);
    const panelRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
      const panel = panelRef.current;
      if (!isExpanded && panel?.contains(panel.ownerDocument.activeElement)) {
        triggerRef.current?.focus();
      }
    }, [isExpanded]);

    const handleClick = () => {
      const nextExpanded = !isExpanded;
      if (expanded === undefined) setInternalExpanded(nextExpanded);
      onExpandedChange?.(nextExpanded);
    };

    return (
      <StyledAccordionItem {...props} ref={ref}>
        <Title>
          <Trigger
            ref={triggerRef}
            id={triggerId}
            type="button"
            data-accordion-trigger=""
            aria-controls={panelId}
            aria-expanded={isExpanded}
            disabled={disabled}
            onClick={handleClick}
            $chevronPosition={chevronPosition}
          >
            <TitleContent>{title}</TitleContent>
            <SystemChevronDownOutline aria-hidden="true" focusable="false" />
          </Trigger>
        </Title>
        <Collapse ref={panelRef} id={panelId} role="group" aria-labelledby={triggerId} inert={!isExpanded}>
          {hasSlotContent(children) && (
            <CollapseContent $contentMaxHeight={contentMaxHeight}>{children}</CollapseContent>
          )}
        </Collapse>
      </StyledAccordionItem>
    );
  },
);

AccordionItem.displayName = 'Accordion.Item';
