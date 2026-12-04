import type { HTMLAttributes, ReactNode } from 'react';

import type { ACCORDION_APPEARANCES, ACCORDION_CHEVRON_POSITIONS, ACCORDION_DIMENSIONS } from './constants';

/** Размер аккордеона. */
export type AccordionDimension = (typeof ACCORDION_DIMENSIONS)[number];
/** Внешний вид аккордеона. */
export type AccordionAppearance = (typeof ACCORDION_APPEARANCES)[number];
/** Положение шеврона в заголовке секции. */
export type AccordionChevronPosition = (typeof ACCORDION_CHEVRON_POSITIONS)[number];

export interface AccordionProps extends HTMLAttributes<HTMLDivElement> {
  /** Размер секций. Значение по умолчанию 'm'. */
  dimension?: AccordionDimension;
  /** Внешний вид группы. Значение по умолчанию 'standard'. */
  appearance?: AccordionAppearance;
  /** Расстояние между секциями Ghost и Flat в пикселях. По умолчанию 4. */
  gap?: number;
}

export interface AccordionItemProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
  /** Содержимое кнопки заголовка. Используйте текст или неинтерактивную разметку. */
  title: ReactNode;
  /** Положение шеврона. Значение по умолчанию 'right'. */
  chevronPosition?: AccordionChevronPosition;
  /** Отключает кнопку заголовка. */
  disabled?: boolean;
  /** Управляемое состояние раскрытия. */
  expanded?: boolean;
  /** Начальное состояние раскрытия при отсутствии expanded. По умолчанию false. */
  defaultExpanded?: boolean;
  /** Максимальная высота содержимого до появления вертикальной прокрутки. По умолчанию '100vh'. */
  contentMaxHeight?: number | string;
  /** Вызывается при попытке пользователя раскрыть или свернуть секцию. */
  onExpandedChange?: (expanded: boolean) => void;
  /** Содержимое раскрываемой панели. */
  children?: ReactNode;
}
