import type { HTMLAttributes } from 'react';

import type { FileInputProps } from './FileInput';
import type { FileItemData, FileItemProps } from './FileItem';
import type { FileItemListProps } from './FileItemList';
import type { DataAttributes } from '../../utils/dataAttributes';

export interface FileUploaderItem extends FileItemData {
  /** Устойчивый идентификатор строки. */
  id: string;
}

export interface FileUploaderSlotProps {
  /** Атрибуты общего контейнера поля и списка. */
  container?: Omit<HTMLAttributes<HTMLDivElement>, 'children' | 'dangerouslySetInnerHTML'> & DataAttributes;
  /** Атрибуты списка. Раскладку задаёт twoColumns, отступы зависят от slotProps.item.dimension. */
  list?: Omit<FileItemListProps, 'children' | 'dangerouslySetInnerHTML' | 'dimension' | 'twoColumns'> & DataAttributes;
  /**
   * Общие свойства всех строк. Передаются последними, поэтому обработчики заменяют встроенные действия.
   * Например, slotProps.item.onRemove заменяет удаление из списка.
   */
  item?: Omit<FileItemProps, 'item' | 'children' | 'dangerouslySetInnerHTML'> & DataAttributes;
}

export interface FileUploaderProps extends FileInputProps {
  /** По умолчанию новые файлы добавляются к списку. При false выбор заменяет весь список. */
  multiple?: boolean;
  /** Свойства контейнера, списка и строк. HTML-атрибуты самого FileUploader передаются в input. */
  slotProps?: FileUploaderSlotProps;
  /**
   * Управляемый список. При сбросе формы приложение может изменить его в onReset.
   * Без этого свойства FileUploader хранит список локально и очищает его при сбросе.
   * При проверке обязательного поля учитывается весь список. В FormData попадают только файлы с item.file.
   * Идентификаторы ранее загруженных документов приложение передаёт на сервер отдельно.
   */
  files?: readonly FileUploaderItem[];
  /**
   * Проверяет весь список при рендере. Получает признак обязательности с учётом FormItem.
   * Верните пустую строку для валидного списка или сообщение для нативной проверки формы.
   * Заменяет стандартные правила. Для их расширения вызовите defaultValidateFiles(files, required).
   */
  validateFiles?: (files: readonly FileUploaderItem[], required: boolean) => string;
  /**
   * Передаёт новый список при добавлении и удалении файлов. При сбросе формы не вызывается.
   * Для ограничений по количеству и размеру отфильтруйте список и передайте результат в files.
   */
  onFilesChange?: (files: FileUploaderItem[]) => void;
  /** Отображает список файлов в две колонки при любой ширине контейнера. По умолчанию одна колонка. */
  twoColumns?: boolean;
  /** Показывать действия удаления. По умолчанию true. */
  removable?: boolean;
  onFilePreview?: (item: FileUploaderItem) => void;
  onFileDownload?: (item: FileUploaderItem) => void;
}
