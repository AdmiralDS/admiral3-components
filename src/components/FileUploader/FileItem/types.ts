import type { ButtonHTMLAttributes, FunctionComponent, HTMLAttributes, ProgressHTMLAttributes, SVGProps } from 'react';

import type { FILE_ITEM_DIMENSIONS, FILE_ITEM_STATUSES } from './constants';
import type { DataAttributes } from '../../../utils/dataAttributes';

export type FileItemDimension = (typeof FILE_ITEM_DIMENSIONS)[number];
export type FileItemStatus = (typeof FILE_ITEM_STATUSES)[number];

export interface FileItemData {
  /** Имя файла, которое отображается в строке. */
  name: string;
  /** Исходный локальный файл. */
  file?: File;
  /** MIME-тип с сервера. Если не задан, используется тип исходного файла. */
  fileType?: string;
  /** Размер в байтах. По умолчанию используется размер исходного файла. */
  size?: number;
  /** Состояние файла: queue, loading, uploaded или error. По умолчанию uploaded. */
  status?: FileItemStatus;
  /** Прогресс от 0 до 100 для состояний loading и error. */
  progress?: number;
  /** Сообщение под строкой файла в состоянии error. По умолчанию «Не удалось загрузить файл». */
  errorMessage?: string;
  /** Адрес миниатюры уже загруженного файла. */
  previewUrl?: string;
  /** Показывать миниатюру или иконку формата. По умолчанию true. */
  showThumbnail?: boolean;
}

export type FileItemActionProps = Omit<
  ButtonHTMLAttributes<HTMLButtonElement>,
  'children' | 'dangerouslySetInnerHTML' | 'type'
> &
  DataAttributes;

export interface FileItemSlotProps {
  preview?: FileItemActionProps;
  download?: FileItemActionProps;
  remove?: FileItemActionProps;
  /**
   * Атрибуты progress. По умолчанию aria-label содержит «Загрузка {имя файла}» при загрузке
   * и «Ошибка загрузки {имя файла}» при ошибке.
   * Значение задаёт item.progress, максимум — 100.
   */
  progress?: Omit<ProgressHTMLAttributes<HTMLProgressElement>, 'value' | 'max'> & DataAttributes;
}

export interface FileItemProps extends HTMLAttributes<HTMLDivElement> {
  /** Данные файла, включая имя, метаданные и состояние. */
  item: FileItemData;
  /** Размер строки. По умолчанию 'm'. */
  dimension?: FileItemDimension;
  /** Переопределяет подпись размера. Получает размер в байтах. По умолчанию единица измерения выбирается автоматически. */
  formatFileSizeInfo?: (sizeInBytes: number) => string;
  /**
   * Переопределяет подпись типа файла. Получает нормализованный MIME-тип или пустую строку.
   * По умолчанию в m формат виден только при неизвестном размере, в l — и рядом с размером.
   * Формат определяется по MIME-типу или расширению имени файла. Своя подпись применяется в обоих размерах.
   */
  formatFileTypeInfo?: (type: string) => string;
  /**
   * Переопределяет иконку. Получает нормализованный MIME-тип или пустую строку.
   * По умолчанию иконка выбирается по MIME-типу или расширению. Для неизвестного формата используется общая иконка.
   */
  formatFileTypeIcon?: (type: string) => FunctionComponent<SVGProps<SVGSVGElement>>;
  /** Атрибуты кнопок и индикатора прогресса. onClick кнопки заменяет соответствующий обработчик onPreview, onDownload или onRemove. */
  slotProps?: FileItemSlotProps;
  /** Делает область имени и миниатюры интерактивной. При её активации приложение может открыть файл. */
  onPreview?: () => void;
  /** Показывает кнопку скачивания. При её активации приложение может скачать файл. */
  onDownload?: () => void;
  /** Показывает кнопку удаления. При её активации приложение может удалить файл из списка. */
  onRemove?: () => void;
}
