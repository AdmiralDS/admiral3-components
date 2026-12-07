import type { PlaygroundScenario } from './index';
import { TreeItemOverflowDirtyTemplate } from './TreeItemOverflowDirty.template';
import { TreeItemNavigationDirtyTemplate } from '../../src/components/_internal/TreeItem/stories/TreeItemNavigationDirty.template';
import { TreeItemSelectTreeTemplate } from '../../src/components/_internal/TreeItem/stories/TreeItemSelectTree.template';
import { TreeItemTreeViewTemplate } from '../../src/components/_internal/TreeItem/stories/TreeItemTreeView.template';

export const treeItemScenarios: PlaygroundScenario[] = [
  { id: 'tree-item/navigation', title: 'TreeItem', render: () => <TreeItemNavigationDirtyTemplate /> },
  { id: 'tree-item/tree-view', title: 'TreeItem: TreeView', render: () => <TreeItemTreeViewTemplate /> },
  { id: 'tree-item/select-tree', title: 'TreeItem: Select Tree', render: () => <TreeItemSelectTreeTemplate /> },
  { id: 'tree-item/overflow', title: 'TreeItem: переполнение', render: () => <TreeItemOverflowDirtyTemplate /> },
];
