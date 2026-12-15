import type { HTMLAttributes, ReactNode } from 'react';

import type { TREE_VIEW_COLLAPSE_BEHAVIORS, TREE_VIEW_DIMENSIONS } from './constants';
import type { TREE_ITEM_VARIANTS } from '../_internal/TreeItem/constants';

export type TreeViewDimension = (typeof TREE_VIEW_DIMENSIONS)[number];

export type TreeViewCollapseBehavior = (typeof TREE_VIEW_COLLAPSE_BEHAVIORS)[number];

export interface TreeNode {
  /** Уникальный идентификатор во всём дереве. */
  readonly id: string;
  readonly label: string;
  readonly children?: readonly TreeNode[];
  /** Декоративная иконка рядом с подписью. */
  readonly icon?: ReactNode;
  readonly variant?: (typeof TREE_ITEM_VARIANTS)[number];
}

interface TreeViewBaseProps extends Omit<
  HTMLAttributes<HTMLDivElement>,
  'children' | 'dangerouslySetInnerHTML' | 'role' | 'tabIndex' | 'aria-multiselectable' | 'aria-activedescendant'
> {
  items: readonly TreeNode[];
  /** Размер строк. По умолчанию m. */
  dimension?: TreeViewDimension;
  /** Расстояние между строками в пикселях. Неотрицательное число, кратное 4. По умолчанию 4. */
  gap?: number;
  /** Раскрытые ветки в управляемом режиме. */
  expandedIds?: readonly string[];
  /** Начально раскрытые ветки в неуправляемом режиме. */
  defaultExpandedIds?: readonly string[];
  onExpandedChange?: (expandedIds: string[]) => void;
  /** Состояние вложенных веток при сворачивании родителя. По умолчанию preserve. */
  collapseBehavior?: TreeViewCollapseBehavior;
}

export type TreeViewProps = TreeViewBaseProps & ({ 'aria-label': string } | { 'aria-labelledby': string });
