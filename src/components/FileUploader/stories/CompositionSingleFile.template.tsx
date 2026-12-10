import { useRef, useState } from 'react';
import type { ChangeEvent } from 'react';

import { SystemAttachFileOutline } from '@admiral-ds/admiral3-icons';

import { Button, FileInput, FileItem } from '@admiral-ds/admiral3-components';

import { StoryDemoDescription, StoryDemoGrid } from '../../stories/StoryContainers';

export const CompositionSingleFileTemplate = () => {
  const inputRef = useRef<HTMLInputElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const [file, setFile] = useState<File>();

  function handleChange({ currentTarget }: ChangeEvent<HTMLInputElement>) {
    setFile(currentTarget.files?.[0]);
  }

  function removeFile() {
    if (inputRef.current) inputRef.current.value = '';
    setFile(undefined);
    buttonRef.current?.focus();
  }

  return (
    <StoryDemoGrid>
      <StoryDemoDescription>
        Для стандартного списка используйте <code>FileUploader</code>. Если нужна собственная разметка, можно собрать её
        из отдельных компонентов. Здесь <code>FileInput</code> выбирает один PDF, а <code>FileItem</code> показывает его
        под кнопкой.
      </StoryDemoDescription>
      <StoryDemoDescription>
        Новый файл заменяет предыдущий. При удалении приложение очищает поле и возвращает фокус на кнопку «Выбрать PDF».
      </StoryDemoDescription>
      <FileInput
        ref={inputRef}
        aria-label="PDF для загрузки"
        accept=".pdf"
        multiple={false}
        onChange={handleChange}
        renderCustomFileInput={({ disabled, openFileDialog }) => (
          <Button ref={buttonRef} appearance="flat" colorMode="neutral" disabled={disabled} onClick={openFileDialog}>
            <SystemAttachFileOutline aria-hidden />
            Выбрать PDF
          </Button>
        )}
      />
      {file && <FileItem item={{ name: file.name, file }} onRemove={removeFile} />}
    </StoryDemoGrid>
  );
};
