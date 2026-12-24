import { textStyles } from '@admiral-ds/admiral3-tokens';

export const ACCORDION_DIMENSIONS = ['m', 's'] as const;
export const ACCORDION_APPEARANCES = ['standard', 'outlined', 'ghost', 'flat'] as const;
export const ACCORDION_CHEVRON_POSITIONS = ['left', 'right'] as const;
export const ACCORDION_DEFAULT_GAP = 4;

export const ACCORDION_DIMENSION_PARAMETERS = {
  m: {
    minHeight: 48,
    paddingInline: 16,
    paddingBlock: 12,
    panelPaddingBottom: 16,
    chevronSize: 24,
    chevronGap: 8,
    headingTypography: textStyles.subtitle.subtitle2,
    panelTypography: textStyles.body.body1Long,
  },
  s: {
    minHeight: 40,
    paddingInline: 12,
    paddingBlock: 10,
    panelPaddingBottom: 12,
    chevronSize: 20,
    chevronGap: 6,
    headingTypography: textStyles.subtitle.subtitle3,
    panelTypography: textStyles.body.body2Long,
  },
} as const;
