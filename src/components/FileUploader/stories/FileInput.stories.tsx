import type { Meta, StoryObj } from '@storybook/react-vite';

import { FileInput } from '@admiral-ds/admiral3-components';

import { FileInputPlaygroundTemplate } from './FileInputPlayground.template';
import fileInputPlaygroundSource from './FileInputPlayground.template?raw';
import { FileInputStatesTemplate } from './FileInputStates.template';
import fileInputStatesSource from './FileInputStates.template?raw';
import { FileInputWithButtonTemplate } from './FileInputWithButton.template';
import fileInputWithButtonSource from './FileInputWithButton.template?raw';

const meta = {
  title: 'Components/FileUploader/FileInput',
  component: FileInput,
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component:
          'Используйте `onChange`, чтобы получить файлы из системного диалога или при перетаскивании. Читайте их из `event.currentTarget.files`. ' +
          'При перетаскивании `onChange` вызывается один раз, если принят хотя бы один файл. ' +
          '`onInput` срабатывает при нативном выборе через диалог. При перетаскивании `FileInput` отправляет только `change`.',
      },
    },
  },
} satisfies Meta<typeof FileInput>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  render: FileInputPlaygroundTemplate,
  parameters: { docs: { source: { code: fileInputPlaygroundSource } } },
};

export const WithButton: Story = {
  name: 'Своя кнопка',
  args: { disabled: false },
  render: FileInputWithButtonTemplate,
  parameters: { controls: { include: ['disabled'] }, docs: { source: { code: fileInputWithButtonSource } } },
};

export const States: Story = {
  name: 'Состояния поля',
  render: FileInputStatesTemplate,
  parameters: { controls: { disable: true }, docs: { source: { code: fileInputStatesSource } } },
};
