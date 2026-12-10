import type { Meta, StoryObj } from '@storybook/react-vite';

import { FileItem } from '@admiral-ds/admiral3-components';

import { FileItemActionsTemplate } from './FileItemActions.template';
import fileItemActionsSource from './FileItemActions.template?raw';
import { FileItemFileTypesTemplate } from './FileItemFileTypes.template';
import fileItemFileTypesSource from './FileItemFileTypes.template?raw';
import { FileItemFormattersTemplate } from './FileItemFormatters.template';
import fileItemFormattersSource from './FileItemFormatters.template?raw';
import { FileItemPlaygroundTemplate } from './FileItemPlayground.template';
import fileItemPlaygroundSource from './FileItemPlayground.template?raw';
import { FileItemPreviewTemplate } from './FileItemPreview.template';
import fileItemPreviewSource from './FileItemPreview.template?raw';
import { FileItemStatesTemplate } from './FileItemStates.template';
import fileItemStatesSource from './FileItemStates.template?raw';
import { FileItemTooltipTemplate } from './FileItemTooltip.template';
import fileItemTooltipSource from './FileItemTooltip.template?raw';
import { FileItemUploadProgressTemplate } from './FileItemUploadProgress.template';
import fileItemUploadProgressSource from './FileItemUploadProgress.template?raw';
import { FILE_ITEM_DIMENSIONS } from '../FileItem/constants';

const meta = {
  title: 'Components/FileUploader/FileItem',
  component: FileItem,
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component:
          '`FileItem` отображает один файл в списке. Приложение хранит список файлов и управляет загрузкой, отменой, просмотром, скачиванием и удалением.',
      },
    },
  },
  args: { dimension: 'm', item: { name: 'Отчёт.pdf', size: 2_500_000 } },
  argTypes: {
    dimension: {
      control: { type: 'inline-radio' },
      options: FILE_ITEM_DIMENSIONS,
    },
  },
} satisfies Meta<typeof FileItem>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  render: FileItemPlaygroundTemplate,
  parameters: { docs: { source: { code: fileItemPlaygroundSource } } },
};

export const States: Story = {
  render: FileItemStatesTemplate,
  parameters: {
    controls: { include: ['dimension'] },
    docs: { source: { code: fileItemStatesSource } },
  },
};

export const UploadProgress: Story = {
  render: FileItemUploadProgressTemplate,
  parameters: {
    controls: { include: ['dimension'] },
    docs: { source: { code: fileItemUploadProgressSource } },
  },
};

export const Formatters: Story = {
  render: FileItemFormattersTemplate,
  parameters: {
    controls: { include: ['dimension'] },
    docs: { source: { code: fileItemFormattersSource } },
  },
};

export const Preview: Story = {
  render: FileItemPreviewTemplate,
  parameters: {
    controls: { include: ['dimension'] },
    docs: { source: { code: fileItemPreviewSource } },
  },
};

export const Actions: Story = {
  render: FileItemActionsTemplate,
  parameters: {
    controls: { include: ['dimension'] },
    docs: { source: { code: fileItemActionsSource } },
  },
};

export const FileTypes: Story = {
  render: FileItemFileTypesTemplate,
  parameters: {
    controls: { include: ['dimension'] },
    docs: { source: { code: fileItemFileTypesSource } },
  },
};

export const Tooltip: Story = {
  render: FileItemTooltipTemplate,
  parameters: {
    controls: { include: ['dimension'] },
    docs: { source: { code: fileItemTooltipSource } },
  },
};
