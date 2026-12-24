import { CategoryGridOutline, CategoryShowTableOutline, RedactListBulletedOutline } from '@admiral-ds/admiral3-icons';

export const CONTENT_SWITCHER_STORY_ITEMS = [
  { value: 'list', label: 'Список', tooltip: 'Показать данные списком', Icon: RedactListBulletedOutline, badge: 12 },
  { value: 'grid', label: 'Сетка', tooltip: 'Показать данные сеткой', Icon: CategoryGridOutline, badge: 3 },
  { value: 'table', label: 'Таблица', tooltip: 'Показать данные таблицей', Icon: CategoryShowTableOutline, badge: 0 },
] as const;

export const CONTENT_SWITCHER_APPEARANCE_LABELS = {
  flat: 'Flat',
  ghost: 'Ghost',
  ghostContrast: 'Ghost Contrast',
  simple: 'Simple',
} as const;
