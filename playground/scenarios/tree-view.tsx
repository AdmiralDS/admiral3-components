import type { PlaygroundScenario } from './index';
import { TreeViewDirtyTemplate } from '../../src/components/TreeView/stories/TreeViewDirty.template';
import { TreeViewPlaygroundTemplate } from '../../src/components/TreeView/stories/TreeViewPlayground.template';

export const treeViewScenarios: PlaygroundScenario[] = [
  {
    id: 'tree-view/default',
    title: 'TreeView',
    render: () => <TreeViewPlaygroundTemplate />,
  },
  {
    id: 'tree-view/dirty',
    title: 'TreeView: клавиатура и внешние обновления',
    render: () => <TreeViewDirtyTemplate />,
  },
];
