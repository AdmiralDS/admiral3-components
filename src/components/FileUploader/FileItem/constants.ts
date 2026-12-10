export const FILE_ITEM_DIMENSIONS = ['m', 'l'] as const;
export const FILE_ITEM_STATUSES = ['uploaded', 'loading', 'queue', 'error'] as const;

export const FILE_ITEM_DIMENSION_PARAMETERS = {
  m: { minHeight: 40, gap: 6, detailsGap: 6, padding: '10px', thumbnailSize: 20 },
  l: { minHeight: 56, gap: 12, detailsGap: 4, padding: '10px 12px', thumbnailSize: 36 },
} as const;

export const FILE_ITEM_LAYOUT = {
  focusOutlineWidth: 2,
  errorGap: 8,
} as const;

export const FILE_ITEM_PROGRESS = {
  height: 2,
  indeterminateWidth: 40,
  indeterminateDuration: '1400ms',
} as const;
