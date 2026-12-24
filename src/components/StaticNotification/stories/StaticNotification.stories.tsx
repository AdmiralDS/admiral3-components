import type { Meta, StoryObj } from '@storybook/react-vite';

import { StaticNotification, type StaticNotificationProps } from '@admiral-ds/admiral3-components';

import { StaticNotificationCustomTemplate } from './StaticNotificationCustom.template';
import staticNotificationCustomTemplateRaw from './StaticNotificationCustom.template?raw';
import { StaticNotificationPlaygroundTemplate } from './StaticNotificationPlayground.template';
import staticNotificationPlaygroundTemplateRaw from './StaticNotificationPlayground.template?raw';
import { StaticNotificationStatusesTemplate } from './StaticNotificationStatuses.template';
import staticNotificationStatusesTemplateRaw from './StaticNotificationStatuses.template?raw';
import { StaticNotificationWithCloseIconTemplate } from './StaticNotificationWithCloseIcon.template';
import staticNotificationWithCloseIconTemplateRaw from './StaticNotificationWithCloseIcon.template?raw';
import { STATIC_NOTIFICATION_STATUSES } from '../constants';

const meta = {
  title: 'Components/StaticNotification',
  component: StaticNotification,
  tags: ['autodocs'],
  argTypes: {
    status: { control: 'inline-radio', options: STATIC_NOTIFICATION_STATUSES },
  },
} satisfies Meta<typeof StaticNotification>;

export default meta;

export const Playground: StoryObj<StaticNotificationProps> = {
  render: StaticNotificationPlaygroundTemplate,
  parameters: {
    docs: {
      source: {
        code: staticNotificationPlaygroundTemplateRaw,
      },
    },
  },
};

export const Statuses: StoryObj<StaticNotificationProps> = {
  render: StaticNotificationStatusesTemplate,
  parameters: {
    controls: { exclude: ['status', 'title', 'content', 'children', 'showCloseIcon'] },
    docs: { source: { code: staticNotificationStatusesTemplateRaw } },
  },
};

export const WithCloseIcon: StoryObj<StaticNotificationProps> = {
  render: StaticNotificationWithCloseIconTemplate,
  parameters: {
    controls: { exclude: ['showCloseIcon', 'children'] },
    docs: { source: { code: staticNotificationWithCloseIconTemplateRaw } },
  },
};

export const CustomContent: StoryObj<StaticNotificationProps> = {
  render: StaticNotificationCustomTemplate,
  parameters: {
    docs: {
      source: {
        code: staticNotificationCustomTemplateRaw,
      },
    },
  },
};
