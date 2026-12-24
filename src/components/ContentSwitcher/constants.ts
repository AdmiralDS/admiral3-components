import { textStyles } from '@admiral-ds/admiral3-tokens';

export const CONTENT_SWITCHER_APPEARANCES = ['flat', 'ghost', 'ghostContrast', 'simple'] as const;
export const CONTENT_SWITCHER_DIMENSIONS = ['l', 'm', 's', 'xs'] as const;

export const CONTENT_SWITCHER_DIMENSION_PARAMETERS = {
  l: {
    minHeight: 48,
    trackPadding: 4,
    flatItemPadding: 16,
    ghostItemPadding: 20,
    iconSize: 24,
    itemGap: 8,
    simpleGap: 32,
    typography: textStyles.body.body1Long,
  },
  m: {
    minHeight: 40,
    trackPadding: 4,
    flatItemPadding: 12,
    ghostItemPadding: 16,
    iconSize: 24,
    itemGap: 8,
    simpleGap: 32,
    typography: textStyles.body.body1Long,
  },
  s: {
    minHeight: 32,
    trackPadding: 3,
    flatItemPadding: 8,
    ghostItemPadding: 12,
    iconSize: 20,
    itemGap: 6,
    simpleGap: 28,
    typography: textStyles.body.body2Long,
  },
  xs: {
    minHeight: 24,
    trackPadding: 2,
    flatItemPadding: 8,
    ghostItemPadding: 8,
    iconSize: 16,
    itemGap: 6,
    simpleGap: 20,
    typography: textStyles.caption.caption1,
  },
} as const;

export const SIMPLE_SELECTED_TYPOGRAPHY = {
  l: textStyles.button.button1,
  m: textStyles.button.button1,
  s: textStyles.button.button2,
  xs: textStyles.button.button3,
};
