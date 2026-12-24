import { DEFAULT_FILE_UPLOAD_ERROR } from './constants';
import type { FileUploaderItem } from './types';

/** Проверяет обязательность списка и первую ошибку загрузки. Допускает файлы в очереди и в процессе загрузки. */
export function defaultValidateFiles(files: readonly FileUploaderItem[], required: boolean): string {
  if (required && !files.length) return 'Добавьте файл';

  const errorFile = files.find(({ status }) => status === 'error');
  return errorFile ? errorFile.errorMessage || DEFAULT_FILE_UPLOAD_ERROR : '';
}
