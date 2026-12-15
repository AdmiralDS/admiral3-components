import type { TreeNode, TreeViewCollapseBehavior } from './types';

export interface TreeNodeEntry {
  node: TreeNode;
  parent: TreeNodeEntry | undefined;
  level: number;
  children: TreeNodeEntry[];
}

export const indexTreeNodes = (items: readonly TreeNode[]) => {
  const roots: TreeNodeEntry[] = [];
  const byId = new Map<string, TreeNodeEntry>();
  const pending = [{ nodes: items[Symbol.iterator](), parent: undefined as TreeNodeEntry | undefined }];

  while (pending.length) {
    const { nodes, parent } = pending[pending.length - 1];
    const next = nodes.next();
    if (next.done) {
      pending.pop();
      continue;
    }

    const node = next.value;
    if (byId.has(node.id)) continue;
    const entry: TreeNodeEntry = { node, parent, level: (parent?.level ?? 0) + 1, children: [] };
    byId.set(node.id, entry);
    (parent?.children ?? roots).push(entry);
    if (node.children?.length) pending.push({ nodes: node.children[Symbol.iterator](), parent: entry });
  }

  return { roots, byId };
};

export const getVisibleTreeNodes = (roots: TreeNodeEntry[], expandedIds: ReadonlySet<string>) => {
  const visible = new Set<string>();
  const pending = [...roots].reverse();
  while (pending.length) {
    const entry = pending.pop()!;
    visible.add(entry.node.id);
    if (expandedIds.has(entry.node.id)) {
      for (let index = entry.children.length - 1; index >= 0; index--) pending.push(entry.children[index]);
    }
  }
  return visible;
};

export const changeTreeExpansion = (
  entry: TreeNodeEntry,
  expanded: boolean,
  expandedIds: ReadonlySet<string>,
  collapseBehavior: TreeViewCollapseBehavior,
) => {
  const next = new Set(expandedIds);
  if (expanded) {
    next.add(entry.node.id);
  } else {
    next.delete(entry.node.id);
    if (collapseBehavior === 'reset') {
      const pending = [...entry.children];
      while (pending.length) {
        const child = pending.pop()!;
        next.delete(child.node.id);
        for (const descendant of child.children) pending.push(descendant);
      }
    }
  }
  return [...next];
};
