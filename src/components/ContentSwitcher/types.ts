import type { ButtonHTMLAttributes, HTMLAttributes, ReactNode } from 'react';

import type { CONTENT_SWITCHER_APPEARANCES, CONTENT_SWITCHER_DIMENSIONS } from './constants';

export type ContentSwitcherAppearance = (typeof CONTENT_SWITCHER_APPEARANCES)[number];
export type ContentSwitcherDimension = (typeof CONTENT_SWITCHER_DIMENSIONS)[number];

export interface ContentSwitcherProps extends Omit<HTMLAttributes<HTMLDivElement>, 'defaultValue' | 'onChange'> {
  /** Внешний вид группы. Значение по умолчанию 'flat'. */
  appearance?: ContentSwitcherAppearance;
  /** Размер компонента. Значение по умолчанию 'm'. */
  dimension?: ContentSwitcherDimension;
  /** Добавляет обводку группе в вариантах 'ghost' и 'ghostContrast'. */
  outlined?: boolean;
  /** Занимает всю доступную ширину и делит её поровну между сегментами с учётом ширины их содержимого. */
  adaptive?: boolean;
  /** Выбранное значение в управляемом режиме. */
  value?: string;
  /** Начальный выбор. По умолчанию выбирается первый доступный сегмент. */
  defaultValue?: string;
  /** Вызывается при выборе другого доступного сегмента. */
  onChange?: (value: string) => void;
}

export interface ContentSwitcherItemProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  /** Уникальное значение сегмента в группе. */
  value: string;
  /** Декоративная иконка перед подписью. */
  icon?: ReactNode;
  /** Содержимое счётчика после подписи. */
  badge?: number;
}

export interface ContentSwitcherIndicatorBounds {
  left: number;
  width: number;
}

export interface ContentSwitcherIndicator extends ContentSwitcherIndicatorBounds {
  animate: boolean;
}

export interface ContentSwitcherContainerProps<
  Appearance extends ContentSwitcherAppearance,
> extends HTMLAttributes<HTMLDivElement> {
  appearance: Appearance;
  adaptive: boolean;
  dimension: ContentSwitcherDimension;
}

export interface ContentSwitcherAnimateProps extends ContentSwitcherContainerProps<
  Exclude<ContentSwitcherAppearance, 'simple'>
> {
  outlined?: boolean;
  selectedValue?: string;
}

export interface ContentSwitcherSimpleProps extends ContentSwitcherContainerProps<'simple'> {
  dimension: Exclude<ContentSwitcherDimension, 'l'>;
}

export interface StyledContentSwitcherItemProps {
  $appearance: ContentSwitcherAppearance;
  $dimension: ContentSwitcherDimension;
}

export interface StyledContentSwitcherContainerProps extends StyledContentSwitcherItemProps {
  $adaptive: boolean;
}

export interface StyledContentSwitcherAnimateProps extends StyledContentSwitcherContainerProps {
  $indicator?: ContentSwitcherIndicator;
  $trackPadding: number;
}
