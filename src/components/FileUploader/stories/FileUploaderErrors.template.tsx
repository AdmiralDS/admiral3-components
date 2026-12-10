import { useId, useState } from 'react';

import styled from 'styled-components';

import { FileUploader, FormItem, type FileItemDimension, type FileUploaderItem } from '@admiral-ds/admiral3-components';

import imageUrl from './Cyberpunk.jpg?url&no-inline';
import { StoryDemoDescription, StoryDemoGrid } from '../../stories/StoryContainers';

const Examples = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(480px, 100%), 1fr));
  gap: 24px 40px;
  align-items: start;
`;

const initialFiles: FileUploaderItem[] = [
  { id: 'photo', name: 'Cyberpunk.jpg', previewUrl: imageUrl, size: 932_645 },
  { id: 'archive', name: 'Архив.zip', size: 9_000_000, status: 'error', progress: 50, errorMessage: 'Ошибка загрузки' },
  { id: 'report', name: 'Отчёт.pdf', size: 2_500_000 },
];

const maxFiles = 3;
const limitMessage = 'Не удалось добавить один или несколько файлов. Можно загрузить не более трёх документов.';

function UploadExample({ dimension }: { dimension: FileItemDimension }) {
  const id = useId();
  const label = `Документы · ${dimension.toUpperCase()}`;
  const [files, setFiles] = useState(initialFiles);
  const [message, setMessage] = useState(limitMessage);

  function handleChange(next: FileUploaderItem[]) {
    const adding = next.length > files.length;
    const candidates = adding ? next.filter((item) => item.status !== 'error') : next;
    setMessage(candidates.length > maxFiles ? limitMessage : '');
    setFiles(candidates.slice(0, maxFiles));
  }

  return (
    <FormItem
      htmlFor={id}
      label={label}
      status={message ? 'error' : undefined}
      description={
        message && (
          <span id={id + '-error'} role="status">
            {message}
          </span>
        )
      }
    >
      <FileUploader
        id={id}
        aria-describedby={message ? id + '-error' : undefined}
        files={files}
        onFilesChange={handleChange}
        dropAreaText="Перетащите сюда или выберите на устройстве не более трёх документов для загрузки"
        slotProps={{ list: { 'aria-label': label }, item: { dimension } }}
      />
    </FormItem>
  );
}

export const FileUploaderErrorsTemplate = () => (
  <StoryDemoGrid $maxWidth="1000px">
    <StoryDemoDescription>
      В каждом списке показаны две ошибки. Сообщение под архивом относится только к нему. Сообщение под списком
      означает, что при выборе файлов был превышен лимит.
    </StoryDemoDescription>
    <StoryDemoDescription>
      Выберите новый файл. В этом примере приложение уберёт строку с ошибкой и освободит место для нового документа.
      Если выбрать сразу несколько файлов, приложение добавит их по порядку, пока в списке не окажется три документа.
    </StoryDemoDescription>
    <Examples>
      <UploadExample dimension="l" />
      <UploadExample dimension="m" />
    </Examples>
  </StoryDemoGrid>
);
