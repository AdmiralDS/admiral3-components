import { useEffect, useLayoutEffect, useRef, type KeyboardEvent, type ReactNode } from 'react';

import { useRovingFocus, type UseRovingFocusResult } from '@admiral-ds/admiral3-components';

import { ExampleTree } from './style';
import { TreeItem } from '../TreeItem';
import type { TreeItemProps } from '../types';

type Navigation = UseRovingFocusResult<HTMLDivElement, string>;
type WithoutTabIndex<T> = T extends unknown ? Omit<T, 'tabIndex'> : never;

export const RegisteredTreeItem = ({
  navigation,
  ...props
}: WithoutTabIndex<TreeItemProps> & { navigation: Navigation }) => {
  const ref = useRef<HTMLDivElement>(null);
  const { getItemTabIndex, registerItem, updateItem } = navigation;
  const { id } = props;
  const disabled = (props.selection ?? props.checkbox)?.disabledReason !== undefined && !props.expansion;

  useLayoutEffect(() => registerItem({ id, ref }), [id, registerItem]);
  useLayoutEffect(() => updateItem(id, { disabled }), [id, disabled, updateItem]);

  return <TreeItem {...props} ref={ref} tabIndex={getItemTabIndex(id)} />;
};

interface ExampleExpandableItem {
  id: string;
  expanded: boolean;
  childIds: readonly string[];
  onExpandedChange: (expanded: boolean) => void;
}

export const TreeItemExample = ({
  label,
  multiselectable,
  entryItemId,
  expandableItems,
  onLeave,
  children,
}: {
  label: string;
  multiselectable?: boolean;
  entryItemId: string;
  expandableItems: readonly ExampleExpandableItem[];
  onLeave: () => void;
  children: (navigation: Navigation) => ReactNode;
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const navigation = useRovingFocus<HTMLDivElement, string>({
    containerRef,
    entryItemId,
    navigationAxis: 'vertical',
    loop: false,
  });

  useEffect(() => {
    const tree = containerRef.current;
    if (!tree) return;

    const handlePointerDown = (event: PointerEvent) => {
      if (!tree.contains(event.target as Node)) onLeave();
    };

    tree.ownerDocument.addEventListener('pointerdown', handlePointerDown, true);
    return () => tree.ownerDocument.removeEventListener('pointerdown', handlePointerDown, true);
  }, [onLeave]);

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') {
      navigation.onKeyDown(event);
      return;
    }

    if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    const item = navigation.getItemByTarget(event.target);
    if (!item) return;

    const expandableItem = expandableItems.find(({ id }) => id === item.id);
    if (event.key === 'ArrowRight' && expandableItem) {
      event.preventDefault();
      if (!expandableItem.expanded) {
        expandableItem.onExpandedChange(true);
      } else {
        for (const id of expandableItem.childIds) {
          const child = navigation.getItemById(id);
          if (child?.disabled || !child?.ref.current?.isConnected) continue;
          child.ref.current.focus();
          break;
        }
      }
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault();
      if (expandableItem?.expanded) {
        expandableItem.onExpandedChange(false);
      } else {
        const parent = expandableItems.find(({ childIds }) => childIds.includes(item.id));
        if (parent) navigation.getItemById(parent.id)?.ref.current?.focus();
      }
    }
  };

  return (
    <ExampleTree
      ref={containerRef}
      role="tree"
      aria-label={label}
      aria-multiselectable={multiselectable || undefined}
      onFocus={navigation.onFocus}
      onBlur={(event) => {
        navigation.onBlur(event);
        if (!event.currentTarget.contains(event.relatedTarget)) onLeave();
      }}
      onKeyDown={handleKeyDown}
    >
      {children(navigation)}
    </ExampleTree>
  );
};
