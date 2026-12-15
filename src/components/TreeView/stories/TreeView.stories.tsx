import type { Meta, StoryObj } from '@storybook/react-vite';

import { TreeView, type TreeViewProps } from '@admiral-ds/admiral3-components';

import { TreeViewCollapseBehaviorTemplate } from './TreeViewCollapseBehavior.template';
import collapseBehaviorSource from './TreeViewCollapseBehavior.template?raw';
import { TreeViewControlledTemplate } from './TreeViewControlled.template';
import controlledSource from './TreeViewControlled.template?raw';
import { TreeViewCustomGapTemplate } from './TreeViewCustomGap.template';
import customGapSource from './TreeViewCustomGap.template?raw';
import { TreeViewDimensionsTemplate } from './TreeViewDimensions.template';
import dimensionsSource from './TreeViewDimensions.template?raw';
import { TreeViewPlaygroundTemplate } from './TreeViewPlayground.template';
import playgroundSource from './TreeViewPlayground.template?raw';
import {
  DEFAULT_TREE_VIEW_GAP,
  TREE_VIEW_COLLAPSE_BEHAVIORS,
  TREE_VIEW_DIMENSIONS,
  TREE_VIEW_GAP_STEP,
} from '../constants';

const meta = {
  title: 'Components/TreeView',
  component: TreeView,
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component:
          'Компонент для отображения древовидных списков.\n\n' +
          'Ширина настраивается вручную, по умолчанию это 768px. Проп `gap` задаёт вертикальный интервал на всех уровнях с шагом 4 px. По умолчанию и при недопустимом значении используется 4 px.',
      },
    },
  },
  argTypes: {
    dimension: { control: 'inline-radio', options: TREE_VIEW_DIMENSIONS },
    gap: { control: { type: 'number', min: 0, step: TREE_VIEW_GAP_STEP } },
    collapseBehavior: { control: 'inline-radio', options: TREE_VIEW_COLLAPSE_BEHAVIORS },
    items: { control: false },
    expandedIds: { control: false },
    defaultExpandedIds: { control: false },
  },
} satisfies Meta<typeof TreeView>;

export default meta;

type TreeViewStoryArgs = Pick<TreeViewProps, 'dimension' | 'collapseBehavior' | 'gap'>;

const defaultArgs: TreeViewStoryArgs = {
  dimension: 'm',
  gap: DEFAULT_TREE_VIEW_GAP,
  collapseBehavior: 'preserve',
};

export const Playground: StoryObj<TreeViewStoryArgs> = {
  args: defaultArgs,
  render: TreeViewPlaygroundTemplate,
  parameters: { docs: { source: { code: playgroundSource } } },
};

export const Controlled: StoryObj<TreeViewStoryArgs> = {
  args: defaultArgs,
  render: TreeViewControlledTemplate,
  parameters: { docs: { source: { code: controlledSource } } },
};

export const CollapseBehavior: StoryObj<Pick<TreeViewProps, 'dimension' | 'gap'>> = {
  args: { dimension: 'm', gap: DEFAULT_TREE_VIEW_GAP },
  render: TreeViewCollapseBehaviorTemplate,
  parameters: {
    controls: { exclude: ['collapseBehavior'] },
    docs: {
      description: {
        story:
          'Сверните «Документы» и раскройте снова в каждом примере. При `preserve` ветка «Отчёты» останется раскрытой, при `reset` её нужно будет раскрыть заново.',
      },
      source: { code: collapseBehaviorSource },
    },
  },
};

export const Dimensions: StoryObj = {
  render: TreeViewDimensionsTemplate,
  parameters: {
    controls: { exclude: ['dimension', 'gap', 'collapseBehavior'] },
    docs: { source: { code: dimensionsSource } },
  },
};

export const CustomGap: StoryObj = {
  render: TreeViewCustomGapTemplate,
  parameters: {
    controls: { exclude: ['dimension', 'gap', 'collapseBehavior'] },
    docs: { source: { code: customGapSource } },
  },
};
