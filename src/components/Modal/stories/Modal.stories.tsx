import type { Meta, StoryObj } from '@storybook/react-vite';

import { Modal, type ModalProps } from '@admiral-ds/admiral3-components';

import { ModalPlaygroundTemplate } from './ModalPlayground.template';
import modalPlaygroundTemplateRaw from './ModalPlayground.template?raw';
import { MODAL_DIMENSIONS } from '../constants';

const meta = {
  title: 'Components/Modal',
  component: Modal,
  tags: ['autodocs'],
  argTypes: {
    dimension: {
      control: { type: 'inline-radio' },
      options: MODAL_DIMENSIONS,
    },
  },
} satisfies Meta<typeof Modal>;

export default meta;

const defaultArgs: ModalProps = {
  children: 'Modal',
  dimension: 'm',
};

export const Playground: StoryObj<ModalProps> = {
  args: defaultArgs,
  render: ModalPlaygroundTemplate,
  parameters: {
    docs: {
      source: {
        code: modalPlaygroundTemplateRaw,
      },
    },
  },
};
