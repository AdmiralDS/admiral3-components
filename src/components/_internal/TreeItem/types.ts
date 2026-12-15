import type { ReactNode, Ref } from 'react';

import type { TREE_ITEM_DIMENSIONS, TREE_ITEM_VARIANTS } from './constants';

interface TreeItemActionAvailability {
  /** Блокирует основное действие и задаёт доступное описание причины. */
  disabledReason?: string;
}

interface TreeItemSelection extends TreeItemActionAvailability {
  selected: boolean;
  onSelect: (id: string) => void;
}

interface TreeItemCheckbox extends TreeItemActionAvailability {
  checked: boolean | 'mixed';
  highlighted?: boolean;
  onCheck: (id: string) => void;
}

interface TreeItemBaseProps {
  id: string;
  label: string;
  /** Декоративное представление метки. Доступное имя задаёт label. */
  labelContent?: ReactNode;
  icon?: ReactNode;
  dimension?: (typeof TREE_ITEM_DIMENSIONS)[number];
  variant?: (typeof TREE_ITEM_VARIANTS)[number];
  labelProps?: {
    className?: string;
    ref?: Ref<HTMLSpanElement>;
  };
  'aria-describedby'?: string;
  level: number;
  positionInSet: number;
  setSize: number;
  tabIndex: 0 | -1;
  expansion?: { expanded: boolean; childGroupId: string; onExpandedChange: (expanded: boolean) => void };
}

export type TreeItemProps = TreeItemBaseProps &
  (
    | { selection?: TreeItemSelection; checkbox?: never; focusOnly?: never }
    | { selection?: never; checkbox: TreeItemCheckbox; focusOnly?: never }
    | { selection?: never; checkbox?: never; focusOnly: true }
  );
