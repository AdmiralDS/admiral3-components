import type { HTMLAttributes } from 'react';

import type { FileItemDimension } from '../FileItem';

export interface FileItemListProps extends HTMLAttributes<HTMLUListElement> {
  /** Отступы между строками и колонками. По умолчанию m (12 px), для l — 16 px. Размер FileItem задаётся отдельно. */
  dimension?: FileItemDimension;
  /** Отображает список файлов в две колонки при любой ширине контейнера. По умолчанию одна колонка. */
  twoColumns?: boolean;
}
