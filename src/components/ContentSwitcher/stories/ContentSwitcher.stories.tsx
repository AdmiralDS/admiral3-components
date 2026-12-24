import type { Meta, StoryObj } from '@storybook/react-vite';

import { ContentSwitcher, type ContentSwitcherProps } from '@admiral-ds/admiral3-components';

import { ContentSwitcherAdaptiveTemplate } from './ContentSwitcherAdaptive.template';
import contentSwitcherAdaptiveTemplateRaw from './ContentSwitcherAdaptive.template?raw';
import { ContentSwitcherAppearancesTemplate } from './ContentSwitcherAppearances.template';
import contentSwitcherAppearancesTemplateRaw from './ContentSwitcherAppearances.template?raw';
import { ContentSwitcherControlledUncontrolledTemplate } from './ContentSwitcherControlledUncontrolled.template';
import contentSwitcherControlledUncontrolledTemplateRaw from './ContentSwitcherControlledUncontrolled.template?raw';
import { ContentSwitcherDimensionsTemplate } from './ContentSwitcherDimensions.template';
import contentSwitcherDimensionsTemplateRaw from './ContentSwitcherDimensions.template?raw';
import { ContentSwitcherIconOnlyTemplate } from './ContentSwitcherIconOnly.template';
import contentSwitcherIconOnlyTemplateRaw from './ContentSwitcherIconOnly.template?raw';
import { ContentSwitcherOutlinedTemplate } from './ContentSwitcherOutlined.template';
import contentSwitcherOutlinedTemplateRaw from './ContentSwitcherOutlined.template?raw';
import { ContentSwitcherPlaygroundTemplate } from './ContentSwitcherPlayground.template';
import contentSwitcherPlaygroundTemplateRaw from './ContentSwitcherPlayground.template?raw';
import { CONTENT_SWITCHER_APPEARANCES, CONTENT_SWITCHER_DIMENSIONS } from '../constants';
import { ContentSwitcherContentTemplate } from './ContentSwitcherContent.template';
import contentSwitcherContentTemplateRaw from './ContentSwitcherContent.template?raw';

const meta = {
  title: 'Components/ContentSwitcher',
  component: ContentSwitcher,
  tags: ['autodocs'],
  argTypes: {
    appearance: {
      control: { type: 'inline-radio' },
      options: CONTENT_SWITCHER_APPEARANCES,
    },
    dimension: {
      control: { type: 'inline-radio' },
      options: CONTENT_SWITCHER_DIMENSIONS,
    },
    adaptive: { control: 'boolean' },
    value: { control: false },
    defaultValue: { control: false },
  },
} satisfies Meta<typeof ContentSwitcher>;

export default meta;

export const Playground: StoryObj<ContentSwitcherProps> = {
  args: {
    appearance: 'flat',
    dimension: 'm',
    outlined: false,
    adaptive: false,
  },
  render: ContentSwitcherPlaygroundTemplate,
  parameters: {
    docs: {
      source: {
        code: contentSwitcherPlaygroundTemplateRaw,
      },
    },
  },
};

export const Appearances: StoryObj<ContentSwitcherProps> = {
  render: ContentSwitcherAppearancesTemplate,
  parameters: {
    controls: { exclude: ['appearance'] },
    docs: { source: { code: contentSwitcherAppearancesTemplateRaw } },
  },
};

export const Dimensions: StoryObj<ContentSwitcherProps> = {
  render: ContentSwitcherDimensionsTemplate,
  parameters: {
    controls: { exclude: ['dimension'] },
    docs: { source: { code: contentSwitcherDimensionsTemplateRaw } },
  },
};

export const Outlined: StoryObj<ContentSwitcherProps> = {
  render: ContentSwitcherOutlinedTemplate,
  parameters: {
    controls: { exclude: ['appearance'] },
    docs: { source: { code: contentSwitcherOutlinedTemplateRaw } },
  },
};

export const Adaptive: StoryObj<ContentSwitcherProps> = {
  render: ContentSwitcherAdaptiveTemplate,
  parameters: {
    controls: { exclude: ['adaptive'] },
    docs: { source: { code: contentSwitcherAdaptiveTemplateRaw } },
  },
};

export const IconOnly: StoryObj<ContentSwitcherProps> = {
  render: ContentSwitcherIconOnlyTemplate,
  parameters: {
    docs: { source: { code: contentSwitcherIconOnlyTemplateRaw } },
  },
};
export const Content: StoryObj<ContentSwitcherProps> = {
  render: ContentSwitcherContentTemplate,
  parameters: {
    docs: { source: { code: contentSwitcherContentTemplateRaw } },
  },
};

export const ControlledUncontrolled: StoryObj<ContentSwitcherProps> = {
  name: 'Controlled и uncontrolled',
  render: ContentSwitcherControlledUncontrolledTemplate,
  parameters: {
    docs: { source: { code: contentSwitcherControlledUncontrolledTemplateRaw } },
  },
};
