import { Description, Stories, Title } from '@storybook/addon-docs/blocks';
import type { Meta, StoryObj } from '@storybook/react-vite';

import { CompositionFileListTemplate } from './CompositionFileList.template';
import compositionFileListSource from './CompositionFileList.template?raw';
import { CompositionSingleFileTemplate } from './CompositionSingleFile.template';
import compositionSingleFileSource from './CompositionSingleFile.template?raw';

const meta = {
  title: 'Components/FileUploader/Composition',
  tags: ['autodocs'],
  parameters: {
    controls: { disable: true },
    docs: {
      page: () => (
        <>
          <Title />
          <Description />
          <Stories includePrimary title="" />
        </>
      ),
      description: {
        component:
          'Используйте FileUploader для готового поля со списком. Соберите свою композицию из FileInput, FileItem и FileItemList, если нужно изменить расположение элементов или самостоятельно управлять выбором и удалением файлов.',
      },
    },
  },
} satisfies Meta;

export default meta;

type Story = StoryObj<typeof meta>;

export const SingleFile: Story = {
  name: 'Одиночный файл',
  render: CompositionSingleFileTemplate,
  parameters: { docs: { source: { code: compositionSingleFileSource } } },
};

export const FileList: Story = {
  name: 'Список файлов',
  render: CompositionFileListTemplate,
  parameters: { docs: { source: { code: compositionFileListSource } } },
};
