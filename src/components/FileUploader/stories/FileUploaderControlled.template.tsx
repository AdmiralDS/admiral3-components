import { useId, useState } from 'react';

import { FileUploader, FormItem, type FileUploaderItem } from '@admiral-ds/admiral3-components';

import { StoryDemoDescription, StoryDemoGrid } from '../../stories/StoryContainers';

const maxFiles = 4;
const maxFileSize = 10_000_000;

const initialFiles: FileUploaderItem[] = [
  { id: 'report', name: 'Отчёт.pdf', size: 2_500_000, status: 'uploaded' },
  { id: 'archive', name: 'Материалы.zip', size: 9_000_000, status: 'loading', progress: 50 },
  {
    id: 'notes',
    name: 'Комментарии.txt',
    size: 9_200,
    status: 'error',
    errorMessage: 'Не удалось загрузить файл',
  },
];

export const FileUploaderControlledTemplate = () => {
  const id = useId();
  const errorId = `${id}-error`;
  const [files, setFiles] = useState(initialFiles);
  const [listError, setListError] = useState('');

  const handleFilesChange = (nextFiles: FileUploaderItem[]) => {
    const accepted = nextFiles.filter(({ file }) => !file || file.size <= maxFileSize).slice(0, maxFiles);
    setListError(
      accepted.length < nextFiles.length
        ? 'Не удалось добавить один или несколько файлов. Максимум четыре файла до 10 MB каждый.'
        : '',
    );
    setFiles(accepted.map((item) => (item.file ? { ...item, status: 'queue' } : item)));
  };

  return (
    <StoryDemoGrid>
      <StoryDemoDescription>
        Приложение хранит список в <code>files</code> и проверяет новые файлы в <code>onFilesChange</code>. Добавьте
        несколько файлов. В очередь попадут только те, которые укладываются в лимит. Общая ошибка появится под списком,
        а ошибка загрузки — под именем файла.
      </StoryDemoDescription>
      <FormItem
        label="Документы"
        htmlFor={id}
        status={listError ? 'error' : undefined}
        description={
          listError && (
            <span id={errorId} role="status">
              {listError}
            </span>
          )
        }
      >
        <FileUploader
          id={id}
          aria-describedby={listError ? errorId : undefined}
          dropAreaText="Перетащите или выберите не более четырёх файлов до 10 MB каждый"
          files={files}
          slotProps={{ list: { 'aria-label': 'Выбранные документы' }, item: { dimension: 'l' } }}
          onFilesChange={handleFilesChange}
          twoColumns
        />
      </FormItem>
    </StoryDemoGrid>
  );
};
