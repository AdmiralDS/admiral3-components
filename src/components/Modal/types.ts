import type { HTMLAttributes } from 'react';

import type { MODAL_DIMENSIONS } from './constants';

export type ModalDimension = (typeof MODAL_DIMENSIONS)[number];

export interface ModalProps extends HTMLAttributes<HTMLDivElement> {
  /** Размер компонента. Значение по умолчанию 'm'. */
  dimension?: ModalDimension;
}

export interface StyledModalProps {
  $dimension: ModalDimension;
}
