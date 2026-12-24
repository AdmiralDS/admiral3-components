import type { ChangeEventHandler, ComponentPropsWithRef, Ref } from 'react';

import type { INLINE_EDIT_DIMENSIONS } from './constants';
import type { SlotConfig } from '../../types';
import type { BaseInlineEditProps, InlineEditSlotProps } from '../_internal/InlineEditAtoms/types';
import type { Input } from '../Input';

export type InlineEditDimension = (typeof INLINE_EDIT_DIMENSIONS)[number];

export interface InlineEditProps extends BaseInlineEditProps {
  /** Размер компонента. По умолчанию 'm'. */
  dimension?: InlineEditDimension;
  /** Ref нативного поля. Доступен только в режиме редактирования. */
  controlRef?: Ref<HTMLInputElement>;
  /** Изменение черновика в поле. Для изменения сохранённого value используйте onSave. */
  onChange?: ChangeEventHandler<HTMLInputElement>;
  /** Пропсы поля и кнопок. Переопределяют дефолты. Переданные refs объединяются с внутренними. */
  slotProps?: InlineEditSlotProps & { control?: SlotConfig & ComponentPropsWithRef<typeof Input> };
}
