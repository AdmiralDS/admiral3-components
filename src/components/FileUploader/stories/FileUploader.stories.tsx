import type { Meta, StoryObj } from '@storybook/react-vite';

import { FileUploader } from '@admiral-ds/admiral3-components';

import { FileUploaderActionsTemplate } from './FileUploaderActions.template';
import fileUploaderActionsSource from './FileUploaderActions.template?raw';
import { FileUploaderControlledTemplate } from './FileUploaderControlled.template';
import fileUploaderControlledSource from './FileUploaderControlled.template?raw';
import { FileUploaderErrorsTemplate } from './FileUploaderErrors.template';
import fileUploaderErrorsSource from './FileUploaderErrors.template?raw';
import { FileUploaderKeyboardTemplate } from './FileUploaderKeyboard.template';
import fileUploaderKeyboardSource from './FileUploaderKeyboard.template?raw';
import { FileUploaderLayoutsTemplate } from './FileUploaderLayouts.template';
import fileUploaderLayoutsSource from './FileUploaderLayouts.template?raw';
import { FileUploaderPlaygroundTemplate } from './FileUploaderPlayground.template';
import fileUploaderPlaygroundSource from './FileUploaderPlayground.template?raw';
import { FileUploaderQueueTemplate } from './FileUploaderQueue.template';
import fileUploaderQueueSource from './FileUploaderQueue.template?raw';
import { FileUploaderValidationTemplate } from './FileUploaderValidation.template';
import fileUploaderValidationSource from './FileUploaderValidation.template?raw';
import { FileUploaderWithButtonTemplate } from './FileUploaderWithButton.template';
import fileUploaderWithButtonSource from './FileUploaderWithButton.template?raw';

const meta = {
  title: 'Components/FileUploader/FileUploader',
  component: FileUploader,
  tags: ['autodocs'],
} satisfies Meta<typeof FileUploader>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  render: FileUploaderPlaygroundTemplate,
  parameters: { docs: { source: { code: fileUploaderPlaygroundSource } } },
};

export const Controlled: Story = {
  render: FileUploaderControlledTemplate,
  parameters: { docs: { source: { code: fileUploaderControlledSource } } },
};

export const Actions: Story = {
  name: 'Доступность действий',
  render: FileUploaderActionsTemplate,
  parameters: { docs: { source: { code: fileUploaderActionsSource } } },
};

export const Validation: Story = {
  name: 'Проверка списка файлов',
  render: FileUploaderValidationTemplate,
  parameters: { docs: { source: { code: fileUploaderValidationSource } } },
};

export const Layouts: Story = {
  name: 'Варианты раскладки',
  render: FileUploaderLayoutsTemplate,
  parameters: { controls: { disable: true }, docs: { source: { code: fileUploaderLayoutsSource } } },
};

export const Queue: Story = {
  name: 'Очередь загрузки',
  render: FileUploaderQueueTemplate,
  parameters: { controls: { disable: true }, docs: { source: { code: fileUploaderQueueSource } } },
};

export const Errors: Story = {
  name: 'Ошибки загрузки и лимита',
  render: FileUploaderErrorsTemplate,
  parameters: { controls: { disable: true }, docs: { source: { code: fileUploaderErrorsSource } } },
};

export const WithButton: Story = {
  name: 'Загрузка через кнопку',
  render: FileUploaderWithButtonTemplate,
  parameters: { controls: { disable: true }, docs: { source: { code: fileUploaderWithButtonSource } } },
};

export const Keyboard: Story = {
  name: 'Клавиатурная навигация',
  render: FileUploaderKeyboardTemplate,
  parameters: { controls: { disable: true }, docs: { source: { code: fileUploaderKeyboardSource } } },
};
