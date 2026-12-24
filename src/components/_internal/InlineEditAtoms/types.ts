import type {
  ComponentPropsWithRef,
  CSSProperties,
  HTMLAttributes,
  HTMLInputAutoCompleteAttribute,
  ReactNode,
} from 'react';

import type {
  INLINE_EDIT_BLUR_BEHAVIORS,
  INLINE_EDIT_DIMENSIONS,
  INLINE_EDIT_INVALID_BLUR_BEHAVIORS,
} from './constants';
import type { useInlineEdit } from './useInlineEdit';
import type { ComponentStyleConfig, SlotConfig } from '../../../types';
import type { DataAttributes } from '../../../utils/dataAttributes';
import type { Button } from '../../Button';
import type { BaseInputStatus } from '../InputAtoms';

export type BaseInlineEditDimension = (typeof INLINE_EDIT_DIMENSIONS)[number];
export type BaseInlineEditBlurBehavior = (typeof INLINE_EDIT_BLUR_BEHAVIORS)[number];
export type BaseInlineEditInvalidBlurBehavior = (typeof INLINE_EDIT_INVALID_BLUR_BEHAVIORS)[number];

export interface InlineEditSlotProps {
  editButton?: SlotConfig & ComponentPropsWithRef<'button'>;
  saveButton?: SlotConfig & Partial<ComponentPropsWithRef<typeof Button>>;
  cancelButton?: SlotConfig & Partial<ComponentPropsWithRef<typeof Button>>;
}

export type InlineEditContainerProps = Omit<
  HTMLAttributes<HTMLDivElement>,
  'children' | 'dangerouslySetInnerHTML' | 'defaultChecked' | 'defaultValue' | 'onChange'
> &
  DataAttributes;

export interface BaseInlineEditProps extends InlineEditContainerProps {
  autoComplete?: HTMLInputAutoCompleteAttribute | undefined;
  maxLength?: number | undefined;
  minLength?: number | undefined;
  placeholder?: string | undefined;
  required?: boolean | undefined;
  /** Отключает редактирование. */
  disabled?: boolean;
  /** Оставляет только просмотр значения. */
  readOnly?: boolean;
  /** Размер компонента. По умолчанию 'm'. */
  dimension?: BaseInlineEditDimension;
  /** Полужирное начертание. В размерах l/xl применяется всегда. */
  bold?: boolean;
  /** Сохранённое значение в controlled-режиме. Обновляйте его в onSave. */
  value?: string;
  /** Начальное сохранённое значение в uncontrolled-режиме. */
  defaultValue?: string;
  /** Вызывается при подтверждении черновика. */
  onSave?: (value: string) => void;
  /** Вызывается при отмене, получает сохранённое значение. */
  onCancel?: (value: string) => void;
  /** Вызывается при переходе к редактированию. */
  onEdit?: () => void;
  /** Заголовок компонента. */
  label?: ReactNode;
  /** Пояснение или сообщение об ошибке, видимое при редактировании. */
  description?: ReactNode;
  /** Задаёт цвет рамки поля и пояснения при редактировании. Ошибка отключает сохранение. */
  status?: BaseInputStatus;
  /** Действие при уходе фокуса из редактора или клике снаружи. По умолчанию 'cancel'. */
  blurBehavior?: BaseInlineEditBlurBehavior;
  /** Действие при невалидном черновике в режиме blurBehavior='save': 'keepOpen' оставляет редактор открытым, 'cancel' отменяет правку. По умолчанию 'keepOpen'. */
  invalidBlurBehavior?: BaseInlineEditInvalidBlurBehavior;
  /** Ширина редактора вместе с кнопками. По умолчанию '100%'. При ширине экрана меньше 640 px редактор занимает всю доступную ширину. */
  editWidth?: CSSProperties['width'];
  /** Открывает редактор при первом монтировании. По умолчанию false. */
  defaultEditing?: boolean;
  /** CSS-миксин корневого контейнера. */
  cssMixin?: ComponentStyleConfig['cssMixin'];
  /**
   * Пропсы поля ввода и кнопок. Переопределяют одноимённые дефолты, включая содержимое и обработчики.
   * Ссылки объединяются с внутренними refs. Имя кнопки редактирования по умолчанию — «Редактировать».
   * Доступные имена кнопок можно переопределить через aria-label в соответствующих слотах.
   */
  slotProps?: InlineEditSlotProps;
}

export interface InlineEditLayoutProps
  extends
    InlineEditContainerProps,
    Pick<
      BaseInlineEditProps,
      'bold' | 'cssMixin' | 'description' | 'dimension' | 'editWidth' | 'label' | 'slotProps' | 'status'
    > {
  /** Базовый ID экземпляра из useId(). Используется как ID кнопки редактирования, если слот не задаёт свой. */
  baseId: string;
  /** Фактический ID поля ввода. В режиме редактирования подпись ссылается на него через htmlFor. */
  controlId: string;
  /** ID пояснения, на которое поле ссылается через aria-describedby, если пояснение задано. */
  descriptionId: string;
  /** Признак отключённого состояния. В этом состоянии кнопка редактирования скрыта. */
  disabled: boolean;
  /** Признак режима только для чтения. Значение доступно для просмотра без кнопки редактирования. */
  readOnly: boolean;
  /** Сохраняет переносы строк при показе многострочного значения. */
  multiline?: boolean;
  /** Текст, который показывается в режиме просмотра, если сохранённое значение пустое. */
  placeholder?: string;
  /** Поле ввода, которое layout показывает в режиме редактирования. */
  children: ReactNode;
  /** Состояние редактирования, refs и обработчики из useInlineEdit, которые нужны layout. */
  session: Pick<
    ReturnType<typeof useInlineEdit>,
    | 'containerRef'
    | 'controlRef'
    | 'editButtonRef'
    | 'isEditing'
    | 'committedValue'
    | 'begin'
    | 'save'
    | 'cancel'
    | 'handleKeyDown'
  >;
}

export interface InlineEditStyleProps {
  $dimension: BaseInlineEditDimension;
  $bold?: boolean;
}

export interface InlineEditSlotStyleProps {
  $cssMixin?: ComponentStyleConfig['cssMixin'];
}
