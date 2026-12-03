import type { Meta, StoryObj } from '@storybook/react-vite';

import { InlineEdit, type InlineEditProps } from '@admiral-ds/admiral3-components';

import { InlineEditBlurBehaviorTemplate } from './InlineEditBlurBehavior.template';
import blurBehaviorRaw from './InlineEditBlurBehavior.template?raw';
import { InlineEditControlledTemplate } from './InlineEditControlled.template';
import controlledRaw from './InlineEditControlled.template?raw';
import { InlineEditKeyboardNavigationTemplate } from './InlineEditKeyboardNavigation.template';
import keyboardNavigationRaw from './InlineEditKeyboardNavigation.template?raw';
import { InlineEditMobileTemplate } from './InlineEditMobile.template';
import mobileRaw from './InlineEditMobile.template?raw';
import { InlineEditPlaygroundTemplate } from './InlineEditPlayground.template';
import playgroundRaw from './InlineEditPlayground.template?raw';
import { InlineEditSizesTemplate } from './InlineEditSizes.template';
import sizesRaw from './InlineEditSizes.template?raw';
import { InlineEditStatesTemplate } from './InlineEditStates.template';
import statesRaw from './InlineEditStates.template?raw';
import {
  INLINE_EDIT_BLUR_BEHAVIORS,
  INLINE_EDIT_INVALID_BLUR_BEHAVIORS,
} from '../../_internal/InlineEditAtoms/constants';
import { BASE_INPUT_STATUSES } from '../../_internal/InputAtoms/constants';
import { INLINE_EDIT_DIMENSIONS } from '../constants';

const meta = {
  title: 'Components/InlineEdit',
  component: InlineEdit,
  tags: ['autodocs'],
  argTypes: {
    dimension: { control: 'inline-radio', options: INLINE_EDIT_DIMENSIONS },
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
          '**Клавиатура.** Enter или Space на кнопке с карандашом открывает редактор. Enter и Ctrl/Cmd+Enter сохраняют черновик. Escape отменяет правку и возвращает фокус на карандаш. Tab переводит фокус с поля на «Сохранить», затем на «Отменить» и дальше за пределы редактора.',
          '**Уход фокуса.** При выходе из редактора или клике снаружи `blurBehavior` отменяет изменения (`cancel`, по умолчанию), сохраняет валидный черновик (`save`) или оставляет редактор открытым (`keepOpen`). При невалидном черновике в режиме `save` проп `invalidBlurBehavior` оставляет редактор открытым и позволяет фокусу уйти (`keepOpen`, по умолчанию) или отменяет правку (`cancel`).',
          '**Мобильная ширина.** При ширине окна меньше 640 px редактор в режиме редактирования занимает всю доступную ширину. Начиная с 640 px действует `editWidth`.',
        ].join('\n\n'),
      },
    },
  },
} satisfies Meta<typeof InlineEdit>;

export default meta;

type Story = StoryObj<InlineEditProps>;

export const Playground: Story = {
  args: { defaultValue: 'Editable text', dimension: 'm', label: 'Название', description: 'Поясняющий текст' },
  render: InlineEditPlaygroundTemplate,
  parameters: { controls: { disable: false }, docs: { source: { code: playgroundRaw } } },
};

export const Sizes: Story = {
  render: InlineEditSizesTemplate,
  parameters: { docs: { source: { code: sizesRaw } } },
};

export const States: Story = {
  render: InlineEditStatesTemplate,
  parameters: { docs: { source: { code: statesRaw } } },
};

export const Controlled: Story = {
  render: InlineEditControlledTemplate,
  parameters: { docs: { source: { code: controlledRaw } } },
};

export const BlurBehavior: Story = {
  render: InlineEditBlurBehaviorTemplate,
  parameters: { docs: { source: { code: blurBehaviorRaw } } },
};

export const Mobile: Story = {
  render: InlineEditMobileTemplate,
  parameters: { docs: { source: { code: mobileRaw } } },
};

export const KeyboardNavigation: Story = {
  render: InlineEditKeyboardNavigationTemplate,
  parameters: { docs: { source: { code: keyboardNavigationRaw } } },
};
