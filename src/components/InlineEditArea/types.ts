import type { ChangeEventHandler, ComponentPropsWithRef, Ref } from 'react';

import type { INLINE_EDIT_AREA_DIMENSIONS } from './constants';
import type { SlotConfig } from '../../types';
import type { BaseInlineEditProps, InlineEditSlotProps } from '../_internal/InlineEditAtoms/types';
import type { TextArea } from '../TextArea';

export type InlineEditAreaDimension = (typeof INLINE_EDIT_AREA_DIMENSIONS)[number];

export interface InlineEditAreaProps extends BaseInlineEditProps {
  /** Размер компонента. По умолчанию 'm'. */
  dimension?: InlineEditAreaDimension;
  /** Ref нативного поля. Доступен только в режиме редактирования. */
  controlRef?: Ref<HTMLTextAreaElement>;
  /** Изменение черновика в поле. Для изменения сохранённого value используйте onSave. */
  onChange?: ChangeEventHandler<HTMLTextAreaElement>;
  /** Пропсы поля и кнопок. Переопределяют дефолты. Переданные refs объединяются с внутренними. */
  slotProps?: InlineEditSlotProps & { control?: SlotConfig & ComponentPropsWithRef<typeof TextArea> };
  /** Минимальное число строк. По умолчанию slotProps.control.rows или 1. Высота растёт по содержимому. */
  minRows?: number;
  /** Максимальное число строк до появления прокрутки. */
  maxRows?: number;
}
