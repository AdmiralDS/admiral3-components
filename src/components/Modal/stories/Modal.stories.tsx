import type { Meta, StoryObj } from '@storybook/react-vite';

import { Modal } from '@admiral-ds/admiral3-components';

import { ModalCustomContentTemplate } from './ModalCustomContent.template';
import modalCustomContentTemplateRaw from './ModalCustomContent.template?raw';
import { ModalCustomOverlayTemplate } from './ModalCustomOverlay.template';
import modalCustomOverlayTemplateRaw from './ModalCustomOverlay.template?raw';
import { ModalFocusTemplate } from './ModalFocus.template';
import modalFocusTemplateRaw from './ModalFocus.template?raw';
import { ModalNestedTemplate } from './ModalNested.template';
import modalNestedTemplateRaw from './ModalNested.template?raw';
import { ModalOneButtonTemplate } from './ModalOneButton.template';
import modalOneButtonTemplateRaw from './ModalOneButton.template?raw';
import { ModalPlaygroundTemplate } from './ModalPlayground.template';
import modalPlaygroundTemplateRaw from './ModalPlayground.template?raw';
import { ModalPortalledContentTemplate } from './ModalPortalledContent.template';
import modalPortalledContentTemplateRaw from './ModalPortalledContent.template?raw';
import { ModalScrollTemplate } from './ModalScroll.template';
import modalScrollTemplateRaw from './ModalScroll.template?raw';
import { ModalScrollLockTemplate } from './ModalScrollLock.template';
import modalScrollLockTemplateRaw from './ModalScrollLock.template?raw';
import { ModalStatusIconTemplate } from './ModalStatusIcon.template';
import modalStatusIconTemplateRaw from './ModalStatusIcon.template?raw';
import { ModalWidthTemplate } from './ModalWidth.template';
import modalWidthTemplateRaw from './ModalWidth.template?raw';
import { ModalWithoutButtonsTemplate } from './ModalWithoutButtons.template';
import modalWithoutButtonsTemplateRaw from './ModalWithoutButtons.template?raw';

const meta = {
  title: 'Components/Modal',
  component: Modal,
  tags: ['autodocs'],
  argTypes: {
    width: { control: { type: 'number' } },
    mobile: { control: { type: 'boolean' } },
    closeOnEscapeKeyDown: { control: { type: 'boolean' } },
    closeOnOutsideClick: { control: { type: 'boolean' } },
    showCloseIcon: { control: { type: 'boolean' } },
    preventFocusRestore: { control: { type: 'boolean' } },
    children: { control: false },
    onClose: { control: false },
    closeButtonProps: { control: false },
    initialFocusRef: { control: false },
    restoreFocusRef: { control: false },
    container: { control: false },
    overlayStyles: { control: false },
  },
} satisfies Meta<typeof Modal>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  args: { width: 480 },
  render: ModalPlaygroundTemplate,
  parameters: {
    docs: {
      source: {
        code: modalPlaygroundTemplateRaw,
      },
    },
  },
};

export const OneButton: Story = {
  args: { width: 480 },
  render: ModalOneButtonTemplate,
  parameters: {
    docs: { source: { code: modalOneButtonTemplateRaw } },
  },
};

export const WithoutButtons: Story = {
  args: { width: 480 },
  render: ModalWithoutButtonsTemplate,
  parameters: {
    controls: { exclude: ['closeOnEscapeKeyDown', 'closeOnOutsideClick'] },
    docs: { source: { code: modalWithoutButtonsTemplateRaw } },
  },
};

export const NestedModal: Story = {
  args: { width: 480 },
  render: ModalNestedTemplate,
  parameters: {
    controls: { exclude: ['closeOnEscapeKeyDown', 'closeOnOutsideClick'] },
    docs: { source: { code: modalNestedTemplateRaw } },
  },
};

export const ScrollableContent: Story = {
  args: { width: 560 },
  render: ModalScrollTemplate,
  parameters: {
    docs: { source: { code: modalScrollTemplateRaw } },
  },
};

export const CustomContent: Story = {
  args: { width: 560 },
  render: ModalCustomContentTemplate,
  parameters: {
    docs: { source: { code: modalCustomContentTemplateRaw } },
  },
};

export const CustomOverlay: Story = {
  args: { width: 480 },
  render: ModalCustomOverlayTemplate,
  parameters: {
    docs: { source: { code: modalCustomOverlayTemplateRaw } },
  },
};

export const StatusIcon: Story = {
  args: { width: 480 },
  render: ModalStatusIconTemplate,
  parameters: {
    controls: { exclude: ['closeOnEscapeKeyDown', 'closeOnOutsideClick'] },
    docs: { source: { code: modalStatusIconTemplateRaw } },
  },
};

export const Width: Story = {
  render: ModalWidthTemplate,
  parameters: {
    controls: { exclude: ['width'] },
    docs: { source: { code: modalWidthTemplateRaw } },
  },
};

export const ScrollLock: Story = {
  render: ModalScrollLockTemplate,
  parameters: {
    controls: { disable: true },
    docs: {
      story: {
        height: '640px',
        // Отдельный iframe предоставляет собственные document и scrollbar для демонстрации scroll lock.
        inline: false,
      },
      source: {
        code: modalScrollLockTemplateRaw,
      },
    },
  },
};

export const FocusManagement: Story = {
  args: { width: 480 },
  render: ModalFocusTemplate,
  parameters: {
    controls: { exclude: ['closeOnEscapeKeyDown', 'preventFocusRestore'] },
    docs: { source: { code: modalFocusTemplateRaw } },
  },
};

export const PortalledContent: Story = {
  args: { width: 480 },
  render: ModalPortalledContentTemplate,
  parameters: {
    controls: { exclude: ['closeOnEscapeKeyDown'] },
    docs: { source: { code: modalPortalledContentTemplateRaw } },
  },
};
