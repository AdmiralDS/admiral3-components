import type { Meta, StoryObj } from '@storybook/react-vite';

import { TREE_ITEM_DIMENSIONS } from '../constants';
import { TreeItemSelectTreeTemplate } from './TreeItemSelectTree.template';
import treeItemSelectTreeTemplateRaw from './TreeItemSelectTree.template?raw';
import { TreeItemTreeViewTemplate } from './TreeItemTreeView.template';
import treeItemTreeViewTemplateRaw from './TreeItemTreeView.template?raw';

const meta = {
  title: 'Internal/TreeItem',
  tags: ['autodocs'],
} satisfies Meta;

export default meta;

type DesignStory = StoryObj<Parameters<typeof TreeItemTreeViewTemplate>[0]>;

const dimensionControl = { control: 'inline-radio', options: TREE_ITEM_DIMENSIONS } as const;

export const TreeView: DesignStory = {
  args: { dimension: 'm' },
  argTypes: { dimension: dimensionControl },
  render: TreeItemTreeViewTemplate,
  parameters: { docs: { source: { code: treeItemTreeViewTemplateRaw } } },
};

export const SelectTree: DesignStory = {
  args: { dimension: 's' },
  argTypes: { dimension: dimensionControl },
  render: TreeItemSelectTreeTemplate,
  parameters: { docs: { source: { code: treeItemSelectTreeTemplateRaw } } },
};
