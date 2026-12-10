import type { Meta, StoryObj } from '@storybook/react-vite';

import { FileItemList } from '@admiral-ds/admiral3-components';

import { FileItemListPlaygroundTemplate } from './FileItemListPlayground.template';
import fileItemListPlaygroundSource from './FileItemListPlayground.template?raw';
import { FILE_ITEM_DIMENSIONS } from '../FileItem/constants';

const meta = {
  title: 'Components/FileUploader/FileItemList',
  component: FileItemList,
  tags: ['autodocs'],
  args: { dimension: 'm', twoColumns: false },
  argTypes: {
    dimension: { control: { type: 'inline-radio' }, options: FILE_ITEM_DIMENSIONS },
  },
} satisfies Meta<typeof FileItemList>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  render: FileItemListPlaygroundTemplate,
  parameters: { docs: { source: { code: fileItemListPlaygroundSource } } },
};
