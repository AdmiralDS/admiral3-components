import type { Meta, StoryObj } from '@storybook/react-vite';

import { InlineEditArea, type InlineEditAreaProps } from '@admiral-ds/admiral3-components';

import { InlineEditAreaBlurBehaviorTemplate } from './InlineEditAreaBlurBehavior.template';
import blurBehaviorRaw from './InlineEditAreaBlurBehavior.template?raw';
import { InlineEditAreaControlledTemplate } from './InlineEditAreaControlled.template';
import controlledRaw from './InlineEditAreaControlled.template?raw';
import { InlineEditAreaKeyboardNavigationTemplate } from './InlineEditAreaKeyboardNavigation.template';
import keyboardNavigationRaw from './InlineEditAreaKeyboardNavigation.template?raw';
import { InlineEditAreaMobileTemplate } from './InlineEditAreaMobile.template';
import mobileRaw from './InlineEditAreaMobile.template?raw';
import { InlineEditAreaMultilineTemplate } from './InlineEditAreaMultiline.template';
import multilineRaw from './InlineEditAreaMultiline.template?raw';
import { InlineEditAreaPlaygroundTemplate } from './InlineEditAreaPlayground.template';
import playgroundRaw from './InlineEditAreaPlayground.template?raw';
import { InlineEditAreaSizesTemplate } from './InlineEditAreaSizes.template';
import sizesRaw from './InlineEditAreaSizes.template?raw';
import { InlineEditAreaStatesTemplate } from './InlineEditAreaStates.template';
import statesRaw from './InlineEditAreaStates.template?raw';
import {
  INLINE_EDIT_BLUR_BEHAVIORS,
  INLINE_EDIT_INVALID_BLUR_BEHAVIORS,
} from '../../_internal/InlineEditAtoms/constants';
import { BASE_INPUT_STATUSES } from '../../_internal/InputAtoms/constants';
import { INLINE_EDIT_AREA_DIMENSIONS } from '../constants';

const meta = {
  title: 'Components/InlineEditArea',
  component: InlineEditArea,
  tags: ['autodocs'],
  argTypes: {
    dimension: { control: 'inline-radio', options: INLINE_EDIT_AREA_DIMENSIONS },
    status: { control: 'inline-radio', options: BASE_INPUT_STATUSES },
    blurBehavior: { control: 'inline-radio', options: INLINE_EDIT_BLUR_BEHAVIORS },
    invalidBlurBehavior: { control: 'inline-radio', options: INLINE_EDIT_INVALID_BLUR_BEHAVIORS },
    onSave: { action: 'save' },
    onCancel: { action: 'cancel' },
    onEdit: { action: 'edit' },
  },
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        component: [
          '**Использование вне формы.** Редактор предназначен для изменения отдельного значения на странице и сохраняет его через `onSave`. Интеграция с `FormItem` и `FormItemContext` не поддерживается.',
          '**Нативные формы.** Атрибуты `name` и `form` доступны через `slotProps.control` и применяются к полю только во время редактирования. Если поле связано с формой, в `FormData` может попасть черновик. Для отправки сохранённого значения храните его в состоянии приложения через `onSave` и добавляйте в данные формы самостоятельно.',
          '**Клавиатура.** Enter или Space на кнопке с карандашом открывает редактор. Enter добавляет строку, а Ctrl/Cmd+Enter сохраняет черновик. Escape отменяет правку и возвращает фокус на карандаш. Tab переводит фокус с поля на «Сохранить», затем на «Отменить» и дальше за пределы редактора.',
          '**Уход фокуса.** При выходе из редактора или клике снаружи `blurBehavior` отменяет изменения (`cancel`, по умолчанию), сохраняет валидный черновик (`save`) или оставляет редактор открытым (`keepOpen`). При невалидном черновике в режиме `save` проп `invalidBlurBehavior` оставляет редактор открытым и позволяет фокусу уйти (`keepOpen`, по умолчанию) или отменяет правку (`cancel`).',
          '**Мобильная ширина.** При ширине окна меньше 640 px редактор в режиме редактирования занимает всю доступную ширину. Начиная с 640 px действует `editWidth`.',
        ].join('\n\n'),
      },
    },
  },
} satisfies Meta<typeof InlineEditArea>;

export default meta;

type Story = StoryObj<InlineEditAreaProps>;

export const Playground: Story = {
  args: {
    defaultValue:
      'Будущее игр никогда не было таким вдохновляющим. Творчество в играх процветает. Новые сервисы позволяют находить больше игр.',
    dimension: 'm',
    label: 'Название',
    description: 'Поясняющий текст',
  },
  render: InlineEditAreaPlaygroundTemplate,
  parameters: { controls: { disable: false }, docs: { source: { code: playgroundRaw } } },
};

export const Sizes: Story = {
  render: InlineEditAreaSizesTemplate,
  parameters: { docs: { source: { code: sizesRaw } } },
};

export const States: Story = {
  render: InlineEditAreaStatesTemplate,
  parameters: { docs: { source: { code: statesRaw } } },
};

export const Multiline: Story = {
  render: InlineEditAreaMultilineTemplate,
  parameters: { docs: { source: { code: multilineRaw } } },
};

export const Controlled: Story = {
  render: InlineEditAreaControlledTemplate,
  parameters: { docs: { source: { code: controlledRaw } } },
};

export const BlurBehavior: Story = {
  render: InlineEditAreaBlurBehaviorTemplate,
  parameters: { docs: { source: { code: blurBehaviorRaw } } },
};

export const Mobile: Story = {
  render: InlineEditAreaMobileTemplate,
  parameters: { docs: { source: { code: mobileRaw } } },
};

export const KeyboardNavigation: Story = {
  render: InlineEditAreaKeyboardNavigationTemplate,
  parameters: { docs: { source: { code: keyboardNavigationRaw } } },
};
