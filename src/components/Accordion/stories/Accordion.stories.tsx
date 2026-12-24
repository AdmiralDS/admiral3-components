import type { Meta, StoryObj } from '@storybook/react-vite';

import { Accordion, type AccordionProps } from '@admiral-ds/admiral3-components';

import { AccordionAppearancesTemplate } from './AccordionAppearances.template';
import accordionAppearancesTemplateRaw from './AccordionAppearances.template?raw';
import { AccordionChevronLeftTemplate } from './AccordionChevronLeft.template';
import accordionChevronLeftTemplateRaw from './AccordionChevronLeft.template?raw';
import { AccordionControlledUncontrolledTemplate } from './AccordionControlledUncontrolled.template';
import accordionControlledUncontrolledTemplateRaw from './AccordionControlledUncontrolled.template?raw';
import { AccordionPlaygroundTemplate } from './AccordionPlayground.template';
import accordionPlaygroundTemplateRaw from './AccordionPlayground.template?raw';
import { AccordionSizesTemplate } from './AccordionSizes.template';
import accordionSizesTemplateRaw from './AccordionSizes.template?raw';
import { ACCORDION_APPEARANCES, ACCORDION_DIMENSIONS } from '../constants';

const meta = {
  title: 'Components/Accordion',
  component: Accordion,
  tags: ['autodocs'],
  argTypes: {
    appearance: {
      control: { type: 'inline-radio' },
      options: ACCORDION_APPEARANCES,
    },
    dimension: {
      control: { type: 'inline-radio' },
      options: ACCORDION_DIMENSIONS,
    },
    gap: { control: { type: 'number', min: 0 } },
  },
  parameters: {
    controls: { exclude: ['children'] },
    docs: {
      description: {
        component:
          'Передайте `Accordion.Item` внутрь `Accordion`. Секции раскрываются независимо. Используйте title для заголовка и children для содержимого панели. Вариант Ghost рассчитан на поверхность Neutral Base 2.\n\n' +
          '`Tab` и `Shift+Tab` обходят заголовки и интерактивные элементы открытых панелей. ' +
          '`Enter` и `Space` раскрывают и сворачивают секцию. На заголовке `↑` и `↓` перемещают фокус между доступными заголовками, ' +
          'а `Home` и `End` переводят фокус на первый и последний доступные заголовки.',
      },
    },
  },
} satisfies Meta<typeof Accordion>;

export default meta;

export const Playground: StoryObj<AccordionProps> = {
  render: AccordionPlaygroundTemplate,
  parameters: {
    docs: { source: { code: accordionPlaygroundTemplateRaw } },
  },
};

export const Sizes: StoryObj<AccordionProps> = {
  render: AccordionSizesTemplate,
  parameters: {
    controls: { exclude: ['dimension'] },
    docs: { source: { code: accordionSizesTemplateRaw } },
  },
};

export const Appearances: StoryObj<AccordionProps> = {
  render: AccordionAppearancesTemplate,
  parameters: {
    controls: { exclude: ['appearance'] },
    docs: { source: { code: accordionAppearancesTemplateRaw } },
  },
};

export const ControlledUncontrolled: StoryObj<AccordionProps> = {
  name: 'Controlled и uncontrolled',
  render: AccordionControlledUncontrolledTemplate,
  parameters: {
    docs: { source: { code: accordionControlledUncontrolledTemplateRaw } },
  },
};

export const ChevronLeft: StoryObj<AccordionProps> = {
  render: AccordionChevronLeftTemplate,
  parameters: {
    docs: { source: { code: accordionChevronLeftTemplateRaw } },
  },
};
