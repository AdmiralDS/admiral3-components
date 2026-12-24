import { forwardRef, useContext, useLayoutEffect, useMemo, useRef } from 'react';
import type { MouseEvent } from 'react';

import { hasSlotContent } from '#src/utils/hasSlotContent';
import { refSetter } from '#src/utils/refSetter';

import { ContentSwitcherContext } from './ContentSwitcherContext';
import { ContentSwitcherIcon, StyledContentSwitcherItem } from './style';
import type { ContentSwitcherAppearance, ContentSwitcherItemProps } from './types';
import { StyledBadge } from '../Badge/style';
import type { BadgeAppearance } from '../Badge/types';

const getBadgeAppearance = (
  appearance: ContentSwitcherAppearance,
  selected: boolean,
  disabled: boolean,
): BadgeAppearance => {
  if (disabled) return 'neutral2Disable';
  if (!selected) return 'neutral2Inactive';
  return appearance === 'ghostContrast' ? 'neutral1' : 'neutral3';
};

export const ContentSwitcherItem = forwardRef<HTMLButtonElement, ContentSwitcherItemProps>(
  ({ value, disabled = false, children, icon, badge, onClick, ...props }, ref) => {
    const group = useContext(ContentSwitcherContext);
    if (!group) throw new Error('ContentSwitcher.Item must be used inside ContentSwitcher');

    const { appearance, dimension, selectedValue, focusableValue, registerItem, updateItem, select } = group;
    const itemRef = useRef<HTMLButtonElement>(null);
    const disabledRef = useRef(disabled);
    const mergedRef = useMemo(() => refSetter(itemRef, ref), [ref]);
    const selected = value === selectedValue;

    useLayoutEffect(
      () => registerItem({ id: value, ref: itemRef, disabled: disabledRef.current }),
      [registerItem, value],
    );

    useLayoutEffect(() => {
      disabledRef.current = disabled;
      updateItem(value, { disabled });
    }, [disabled, updateItem, value]);

    const handleClick = (event: MouseEvent<HTMLButtonElement>) => {
      onClick?.(event);
      if (event.defaultPrevented || disabled) return;

      itemRef.current?.focus();
      select(value);
    };

    return (
      <StyledContentSwitcherItem
        {...props}
        ref={mergedRef}
        type="button"
        role="radio"
        aria-checked={selected}
        disabled={disabled}
        tabIndex={!disabled && value === focusableValue ? 0 : -1}
        $appearance={appearance}
        $dimension={dimension}
        onClick={handleClick}
      >
        {hasSlotContent(icon) && (
          <ContentSwitcherIcon aria-hidden="true" $dimension={dimension}>
            {icon}
          </ContentSwitcherIcon>
        )}
        {children}
        {hasSlotContent(badge) && (
          <StyledBadge as="span" $appearance={getBadgeAppearance(appearance, selected, disabled)} $dimension="s">
            {badge}
          </StyledBadge>
        )}
      </StyledContentSwitcherItem>
    );
  },
);

ContentSwitcherItem.displayName = 'ContentSwitcher.Item';
