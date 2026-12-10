import { useRef, useState, type ChangeEvent } from 'react';

import { FileInput, FileItem, FileItemList, type FileUploaderItem } from '@admiral-ds/admiral3-components';

import { StoryDemoDescription, StoryDemoGrid } from '../../stories/StoryContainers';

export const CompositionFileListTemplate = () => {
  const inputRef = useRef<HTMLInputElement>(null);
  const nextId = useRef(0);
  const [files, setFiles] = useState<FileUploaderItem[]>([]);

  function handleChange({ currentTarget }: ChangeEvent<HTMLInputElement>) {
    const added = Array.from(currentTarget.files ?? [], (file) => ({
      id: String(nextId.current++),
      name: file.name,
      file,
    }));
    setFiles((items) => [...items, ...added]);
    currentTarget.value = '';
  }

  function removeFile(id: string) {
    setFiles((items) => items.filter((item) => item.id !== id));
    inputRef.current?.focus();
  }

  return (
    <StoryDemoGrid>
      <StoryDemoDescription>
        В <code>FileUploader</code> список расположен под полем. Чтобы показать его над полем, разместите{' '}
        <code>FileItemList</code> с отдельными <code>FileItem</code> перед <code>FileInput</code>.
      </StoryDemoDescription>
      <StoryDemoDescription>
        Добавьте несколько файлов. Приложение хранит их в <code>files</code> и очищает поле после каждого выбора,
        поэтому один файл можно добавить повторно. Для отправки используйте файлы из состояния приложения.
      </StoryDemoDescription>
      {files.length > 0 && (
        <FileItemList aria-label="Вложения" dimension="l">
          {files.map((item) => (
            <FileItem key={item.id} item={item} dimension="l" onRemove={() => removeFile(item.id)} />
          ))}
        </FileItemList>
      )}
      <FileInput ref={inputRef} onChange={handleChange} />
    </StoryDemoGrid>
  );
};
