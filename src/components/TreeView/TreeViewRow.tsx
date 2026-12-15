import { useId, useLayoutEffect, useRef } from 'react';

import type { TreeNodeEntry } from './model';
import { TreeViewGroup } from './style';
import type { TreeViewDimension } from './types';
import type { UseRovingFocusResult } from '../../hooks/useRovingFocus';
import { TreeItem } from '../_internal/TreeItem/TreeItem';

interface TreeViewRowProps {
  entry: TreeNodeEntry;
  positionInSet: number;
  setSize: number;
  dimension: TreeViewDimension;
  expandedIds: ReadonlySet<string>;
  navigation: UseRovingFocusResult<HTMLDivElement, string>;
  onExpand: (entry: TreeNodeEntry, expanded: boolean) => void;
}

export const TreeViewRow = ({
  entry,
  positionInSet,
  setSize,
  dimension,
  expandedIds,
  navigation,
  onExpand,
}: TreeViewRowProps) => {
  const ref = useRef<HTMLDivElement>(null);
  const groupId = useId();
  const { getItemTabIndex, registerItem } = navigation;
  const { id, label, icon, variant } = entry.node;
  const expanded = entry.children.length > 0 && expandedIds.has(id);

  useLayoutEffect(() => registerItem({ id, ref }), [id, registerItem]);

  return (
    <>
      <TreeItem
        ref={ref}
        id={id}
        label={label}
        icon={icon}
        dimension={dimension}
        variant={variant}
        level={entry.level}
        positionInSet={positionInSet}
        setSize={setSize}
        tabIndex={getItemTabIndex(id)}
        focusOnly
        expansion={
          entry.children.length
            ? { expanded, childGroupId: groupId, onExpandedChange: (next) => onExpand(entry, next) }
            : undefined
        }
      />
      {expanded && (
        <TreeViewGroup id={groupId} role="group">
          {entry.children.map((child, index) => (
            <TreeViewRow
              key={child.node.id}
              entry={child}
              positionInSet={index + 1}
              setSize={entry.children.length}
              dimension={dimension}
              expandedIds={expandedIds}
              navigation={navigation}
              onExpand={onExpand}
            />
          ))}
        </TreeViewGroup>
      )}
    </>
  );
};
