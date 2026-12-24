import { textStyles } from '@admiral-ds/admiral3-tokens';

export const INLINE_EDIT_DIMENSIONS = ['xs', 's', 'm', 'l', 'xl'] as const;
export const INLINE_EDIT_BLUR_BEHAVIORS = ['cancel', 'save', 'keepOpen'] as const;
export const INLINE_EDIT_INVALID_BLUR_BEHAVIORS = ['keepOpen', 'cancel'] as const;

export const INLINE_EDIT_DIMENSION_PARAMETERS = {
  xs: {
    height: 24,
    padding: 4,
    gap: 8,
    iconSize: 16,
    labelGap: 6,
    regular: textStyles.caption.caption1,
    bold: textStyles.subtitle.subtitle4,
  },
  s: {
    height: 32,
    padding: 6,
    gap: 10,
    iconSize: 20,
    labelGap: 8,
    regular: textStyles.body.body2Long,
    bold: textStyles.subtitle.subtitle3,
  },
  m: {
    height: 40,
    padding: 8,
    gap: 12,
    iconSize: 24,
    labelGap: 8,
    regular: textStyles.body.body1Long,
    bold: textStyles.subtitle.subtitle2,
  },
  l: {
    height: 48,
    padding: 10,
    gap: 12,
    iconSize: 24,
    labelGap: 8,
    regular: textStyles.header.h5,
    bold: textStyles.header.h5,
  },
  xl: {
    height: 48,
    padding: 8,
    gap: 12,
    iconSize: 28,
    labelGap: 8,
    regular: textStyles.header.h4,
    bold: textStyles.header.h4,
  },
} as const;
