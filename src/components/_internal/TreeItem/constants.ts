import { textStyles } from '@admiral-ds/admiral3-tokens';

export const TREE_ITEM_DIMENSIONS = ['m', 's', 'xs'] as const;
export const TREE_ITEM_VARIANTS = ['header', 'body'] as const;

export const TREE_ITEM_DIMENSION_PARAMETERS = {
  m: {
    height: 40,
    indent: 32,
    icon: 24,
    padding: 8,
    bodyPadding: 2,
    checkGap: 12,
    header: textStyles.subtitle.subtitle2,
    body: textStyles.body.body1Short,
  },
  s: {
    height: 32,
    indent: 28,
    icon: 20,
    padding: 6,
    bodyPadding: 2,
    checkGap: 12,
    header: textStyles.subtitle.subtitle3,
    body: textStyles.body.body2Short,
  },
  xs: {
    height: 24,
    indent: 22,
    icon: 16,
    padding: 4,
    bodyPadding: 0,
    checkGap: 8,
    header: textStyles.subtitle.subtitle4,
    body: textStyles.caption.caption1,
  },
} as const;
