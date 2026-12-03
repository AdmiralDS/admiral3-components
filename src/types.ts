import type { CSSProperties } from 'react';

import type { css } from 'styled-components';

import type { DataAttributes } from './utils/dataAttributes';

/** Способы пользовательской стилизации элемента компонента. */
export interface ComponentStyleConfig {
  /** CSS-класс элемента. */
  className?: string;
  /** Inline-стили элемента. */
  style?: CSSProperties;
  /** CSS-миксин, созданный с помощью styled-components. */
  cssMixin?: ReturnType<typeof css>;
}

/** Стили и data-атрибуты отдельного элемента компонента. */
export type SlotConfig = ComponentStyleConfig & DataAttributes;
