import { useId, useState } from 'react';

import { SystemAttachFileOutline } from '@admiral-ds/admiral3-icons';
import styled from 'styled-components';

import { Button, FileUploader, type FileUploaderItem } from '@admiral-ds/admiral3-components';

import { StoryDemoDescription } from '../../stories/StoryContainers';

const maxFiles = 3;
const maxFileSize = 5_000_000;

const Example = styled.div`
  display: grid;
  gap: 16px;
  width: 100%;
  max-width: 320px;

  > div {
    container-type: inline-size;
  }
`;

const UploadButton = styled(Button)`
  width: 100cqi;
`;

export const FileUploaderWithButtonTemplate = () => {
  const id = useId();
  const errorId = `${id}-error`;
  const [files, setFiles] = useState<FileUploaderItem[]>([]);
  const [error, setError] = useState('');

  function handleChange(items: FileUploaderItem[]) {
    const accepted = items
      .filter(({ file }) => {
        if (!file) return false;
        const mimeType = file.type.split(';', 1)[0].trim().toLowerCase();
        return mimeType === 'image/jpeg' && file.size <= maxFileSize;
      })
      .slice(0, maxFiles);
    setError(
      accepted.length === items.length
        ? ''
        : 'Не удалось добавить один или несколько файлов. Проверьте формат, размер и количество файлов.',
    );
    setFiles(accepted);
  }

  return (
    <Example>
      <StoryDemoDescription id={id}>
        Загрузите до трёх файлов JPG размером до 5 MB каждый. Нажмите кнопку мышью, клавишей Enter или пробелом.
      </StoryDemoDescription>
      <FileUploader
        files={files}
        onFilesChange={handleChange}
        accept="image/jpeg"
        aria-label="Изображения JPG"
        renderCustomFileInput={({ disabled, openFileDialog }) => (
          <UploadButton
            type="button"
            aria-describedby={error ? `${id} ${errorId}` : id}
            colorMode="neutral"
            appearance="flat"
            disabled={disabled}
            onClick={openFileDialog}
          >
            <SystemAttachFileOutline aria-hidden />
            Загрузить файлы
          </UploadButton>
        )}
      />
      {error && (
        <StoryDemoDescription id={errorId} role="status">
          {error}
        </StoryDemoDescription>
      )}
    </Example>
  );
};
