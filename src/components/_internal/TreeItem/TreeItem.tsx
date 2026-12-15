import { forwardRef, useId, useMemo, useRef, type CSSProperties, type KeyboardEvent, type MouseEvent } from 'react';

import { SystemSmallArrowDownOutline, SystemSmallArrowRightOutline } from '@admiral-ds/admiral3-icons';

import {
  TreeItemChevron,
  TreeItemChevronGlyph,
  TreeItemContent,
  TreeItemIcon,
  TreeItemLabel,
  TreeItemMark,
  TreeItemRow,
} from './style';
import type { TreeItemProps } from './types';
import { refSetter } from '../../../utils/refSetter';
import { CheckBoxMarkIcon } from '../../CheckBox/CheckBoxMarkIcon';

export const TreeItem = forwardRef<HTMLDivElement, TreeItemProps>(
  (
    {
      id,
      label,
      labelContent,
      icon,
      dimension = 'm',
      variant = 'body',
      labelProps,
      'aria-describedby': describedBy,
      level,
      positionInSet,
      setSize,
      tabIndex,
      selection,
      checkbox,
      expansion,
      focusOnly,
    },
    ref,
  ) => {
    const rowRef = useRef<HTMLDivElement>(null);
    const mergedRef = useMemo(() => refSetter(rowRef, ref), [ref]);
    const descriptionId = useId();
    const disabledReason = (selection ?? checkbox)?.disabledReason;
    const actionDisabled = disabledReason !== undefined;
    const onActivate = actionDisabled ? undefined : (selection?.onSelect ?? checkbox?.onCheck);
    const rowDisabled = actionDisabled && !expansion;

    const toggleExpansion = () => {
      if (expansion) expansion.onExpandedChange(!expansion.expanded);
    };

    const handleClick = (event: MouseEvent<HTMLDivElement>) => {
      if (event.defaultPrevented || !event.currentTarget.contains(event.target as Node)) return;
      if (focusOnly) event.currentTarget.focus({ preventScroll: true });
      onActivate?.(id);
    };

    const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
      if (event.target !== event.currentTarget || event.defaultPrevented) return;
      if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey || event.nativeEvent.isComposing) return;

      const togglesExpansion = event.key === 'Enter' && expansion !== undefined;
      const activatesRow = onActivate && (event.key === ' ' ? checkbox : event.key === 'Enter' && selection);
      if (!togglesExpansion && !activatesRow) return;

      event.preventDefault();
      if (event.repeat) return;
      if (togglesExpansion) toggleExpansion();
      else onActivate?.(id);
    };

    const handleChevronClick = (event: MouseEvent<HTMLButtonElement>) => {
      event.stopPropagation();
      if (event.defaultPrevented) return;
      rowRef.current?.focus({ preventScroll: true });
      toggleExpansion();
    };

    const preserveFocusOnDisabledRow = (event: MouseEvent<HTMLDivElement>) => {
      if (event.currentTarget.contains(event.target as Node)) event.preventDefault();
    };

    return (
      <TreeItemRow
        ref={mergedRef}
        role="treeitem"
        aria-label={label}
        aria-level={level}
        aria-posinset={positionInSet}
        aria-setsize={setSize}
        aria-expanded={expansion?.expanded}
        aria-owns={expansion?.expanded ? expansion.childGroupId : undefined}
        aria-selected={selection?.selected}
        aria-checked={checkbox?.checked}
        aria-disabled={rowDisabled || undefined}
        aria-describedby={actionDisabled ? [descriptionId, describedBy].filter(Boolean).join(' ') : describedBy}
        tabIndex={rowDisabled ? -1 : tabIndex}
        data-action-enabled={onActivate ? '' : undefined}
        data-focus-only={focusOnly ? '' : undefined}
        data-action-disabled={actionDisabled ? '' : undefined}
        data-highlighted={checkbox?.highlighted ? '' : undefined}
        $dimension={dimension}
        $variant={variant}
        style={{ '--tree-item-depth': level - 1 } as CSSProperties}
        onPointerDownCapture={rowDisabled ? preserveFocusOnDisabledRow : undefined}
        onMouseDownCapture={rowDisabled ? preserveFocusOnDisabledRow : undefined}
        onClick={onActivate || focusOnly ? handleClick : undefined}
        onKeyDown={focusOnly ? undefined : handleKeyDown}
      >
        {expansion ? (
          <TreeItemChevron
            aria-label={expansion.expanded ? `Свернуть: ${label}` : `Раскрыть: ${label}`}
            aria-expanded={expansion.expanded}
            tabIndex={-1}
            onMouseDown={(event) => event.preventDefault()}
            onClick={handleChevronClick}
          >
            {expansion.expanded ? (
              <SystemSmallArrowDownOutline />
            ) : (
              <TreeItemChevronGlyph aria-hidden="true">
                <span>
                  <SystemSmallArrowRightOutline />
                  <SystemSmallArrowRightOutline />
                </span>
              </TreeItemChevronGlyph>
            )}
          </TreeItemChevron>
        ) : (
          <TreeItemIcon aria-hidden="true" />
        )}
        <TreeItemContent data-checkable={checkbox ? '' : undefined}>
          {checkbox && (
            <TreeItemMark
              aria-hidden="true"
              $dimension={dimension}
              $checked={checkbox.checked !== false}
              $disabled={actionDisabled}
            >
              <CheckBoxMarkIcon dimension={dimension} indeterminate={checkbox.checked === 'mixed'} />
            </TreeItemMark>
          )}
          {icon != null && <TreeItemIcon inert>{icon}</TreeItemIcon>}
          <TreeItemLabel ref={labelProps?.ref} className={labelProps?.className}>
            {labelContent == null ? label : <span inert>{labelContent}</span>}
          </TreeItemLabel>
        </TreeItemContent>
        {actionDisabled && (
          <span id={descriptionId} hidden>
            {disabledReason}
          </span>
        )}
      </TreeItemRow>
    );
  },
);

TreeItem.displayName = 'TreeItem';
