import { createContext } from 'react';

import type { UseRovingFocusResult } from '#src/hooks/useRovingFocus';

import type { ContentSwitcherAppearance, ContentSwitcherDimension } from './types';

export interface ContentSwitcherContextValue {
  appearance: ContentSwitcherAppearance;
  dimension: ContentSwitcherDimension;
  selectedValue?: string;
  focusableValue?: string;
  registerItem: UseRovingFocusResult<HTMLButtonElement, string>['registerItem'];
  updateItem: UseRovingFocusResult<HTMLButtonElement, string>['updateItem'];
  select: (value: string) => void;
}

export const ContentSwitcherContext = createContext<ContentSwitcherContextValue | null>(null);
