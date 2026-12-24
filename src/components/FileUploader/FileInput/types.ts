import type { InputHTMLAttributes, ReactNode } from 'react';

export interface RenderFileInputProps {
  /** Открывает системный диалог выбора файлов. */
  openFileDialog: () => void;
  /** Вычисленное состояние поля с учётом FormItem. */
  disabled: boolean;
}

export interface FileInputProps extends Omit<
  InputHTMLAttributes<HTMLInputElement>,
  'type' | 'value' | 'defaultValue' | 'children' | 'size' | 'readOnly' | 'maxLength' | 'onDrop'
> {
  /** Разрешает выбрать несколько файлов за один раз. По умолчанию true. */
  multiple?: boolean;
  /**
   * Подпись зоны выбора. Вместе с внешним label образует доступное имя поля.
   * Его можно переопределить через aria-label или aria-labelledby.
   */
  dropAreaText?: string;
  /**
   * Заменяет стандартную зону. Задайте кнопке доступное имя и передайте openFileDialog в onClick.
   * Для самого поля используйте внешний label или aria-label.
   */
  renderCustomFileInput?: (props: RenderFileInputProps) => ReactNode;
}
