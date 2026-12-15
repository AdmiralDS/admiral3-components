import { forwardRef, useMemo, useRef, useState, type FocusEvent, type KeyboardEvent } from 'react';

import { DEFAULT_TREE_VIEW_GAP, TREE_VIEW_GAP_STEP } from './constants';
import { changeTreeExpansion, getVisibleTreeNodes, indexTreeNodes, type TreeNodeEntry } from './model';
import { StyledTreeView } from './style';
import { TreeViewRow } from './TreeViewRow';
import type { TreeViewProps } from './types';
import { useRovingFocus } from '../../hooks/useRovingFocus';
import { refSetter } from '../../utils/refSetter';

/** Дерево с управляемым или неуправляемым раскрытием веток. */
export const TreeView = forwardRef<HTMLDivElement, TreeViewProps>(
  (
    {
      items,
      dimension = 'm',
      gap = DEFAULT_TREE_VIEW_GAP,
      expandedIds,
      defaultExpandedIds,
      onExpandedChange,
      collapseBehavior = 'preserve',
      onFocus,
      onBlur,
      onKeyDown,
      ...props
    },
    ref,
  ) => {
    const rootRef = useRef<HTMLDivElement>(null);
    const mergedRef = useMemo(() => refSetter(rootRef, ref), [ref]);
    const [internalExpandedIds, setInternalExpandedIds] = useState<readonly string[]>(() => [
      ...(defaultExpandedIds ?? []),
    ]);
    const [focusPath, setFocusPath] = useState<string[]>([]);
    const model = useMemo(() => indexTreeNodes(items), [items]);
    const expanded = useMemo(() => new Set(expandedIds ?? internalExpandedIds), [expandedIds, internalExpandedIds]);
    const visibleIds = useMemo(() => getVisibleTreeNodes(model.roots, expanded), [model, expanded]);
    const rowGap =
      Number.isSafeInteger(gap) && gap >= 0 && gap % TREE_VIEW_GAP_STEP === 0 ? gap : DEFAULT_TREE_VIEW_GAP;
    const entryItemId = focusPath.find((id) => visibleIds.has(id)) ?? model.roots[0]?.node.id;
    const navigation = useRovingFocus<HTMLDivElement, string>({
      containerRef: rootRef,
      fallbackRef: rootRef,
      entryItemId,
      navigationAxis: 'vertical',
      loop: false,
    });

    const changeExpansion = (entry: TreeNodeEntry, nextExpanded: boolean) => {
      if (expanded.has(entry.node.id) === nextExpanded) return;
      const next = changeTreeExpansion(entry, nextExpanded, expanded, collapseBehavior);
      if (expandedIds === undefined) setInternalExpandedIds([...next]);
      onExpandedChange?.(next);
    };

    const handleFocus = (event: FocusEvent<HTMLDivElement>) => {
      onFocus?.(event);
      if (event.defaultPrevented) return;
      navigation.onFocus(event);
      const item = navigation.getItemByTarget(event.target);
      const path: string[] = [];
      for (let entry = item && model.byId.get(item.id); entry; entry = entry.parent) path.push(entry.node.id);
      if (path.length) setFocusPath(path);
    };

    // TODO: При разработке TreeSelect проверить, можно ли вынести переходы между ветками в useTreeNavigation.
    const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
      onKeyDown?.(event);
      if (event.defaultPrevented || event.nativeEvent.isComposing) return;
      if (event.key === 'ArrowUp' || event.key === 'ArrowDown' || event.key === 'Home' || event.key === 'End') {
        navigation.onKeyDown(event);
        return;
      }
      if (event.key !== 'Enter' && event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
      if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
      const item = navigation.getItemByTarget(event.target);
      const row = item?.ref.current;
      const entry = item && model.byId.get(item.id);
      if (!entry || !row || event.target !== row) return;

      const isBranch = entry.children.length > 0;
      const isExpanded = isBranch && expanded.has(entry.node.id);
      if (event.key === 'Enter') {
        if (isBranch) {
          event.preventDefault();
          if (!event.repeat) changeExpansion(entry, !isExpanded);
        }
        return;
      }

      const rtl = row.ownerDocument.defaultView?.getComputedStyle(row).direction === 'rtl';
      const towardChildren = event.key === (rtl ? 'ArrowLeft' : 'ArrowRight');
      if (towardChildren && isBranch) {
        event.preventDefault();
        if (isExpanded) navigation.getItemById(entry.children[0].node.id)?.ref.current?.focus();
        else changeExpansion(entry, true);
      } else if (!towardChildren) {
        if (isExpanded) {
          event.preventDefault();
          changeExpansion(entry, false);
        } else if (entry.parent) {
          event.preventDefault();
          navigation.getItemById(entry.parent.node.id)?.ref.current?.focus();
        }
      }
    };

    return (
      <StyledTreeView
        {...props}
        ref={mergedRef}
        role={model.roots.length ? 'tree' : 'group'}
        $gap={rowGap}
        tabIndex={-1}
        onFocus={handleFocus}
        onBlur={(event) => {
          onBlur?.(event);
          navigation.onBlur(event);
        }}
        onKeyDown={handleKeyDown}
      >
        {/* TODO: При виртуализации брать порядок из visibleIds и сохранять семантику групп и позиции узлов.
            Учитывать gap и высоту многострочных строк. Для фокуса сначала прокрутить к строке и дождаться регистрации. */}
        {model.roots.map((entry, index) => (
          <TreeViewRow
            key={entry.node.id}
            entry={entry}
            positionInSet={index + 1}
            setSize={model.roots.length}
            dimension={dimension}
            expandedIds={expanded}
            navigation={navigation}
            onExpand={changeExpansion}
          />
        ))}
      </StyledTreeView>
    );
  },
);

TreeView.displayName = 'TreeView';
