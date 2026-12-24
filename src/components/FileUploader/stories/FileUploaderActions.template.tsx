import { useState } from 'react';

import styled from 'styled-components';

import { Button, CheckBox, FileUploader, type FileUploaderItem } from '@admiral-ds/admiral3-components';

import imageUrl from './Cyberpunk.jpg?url&no-inline';
import { StoryDemoDescription, StoryDemoGrid } from '../../stories/StoryContainers';

const RestoreButton = styled(Button)`
  justify-self: start;
`;

const image = { id: 'photo', name: 'Cyberpunk.jpg', previewUrl: imageUrl, size: 932_645 };

function downloadImage() {
  const link = document.createElement('a');
  link.href = imageUrl;
  link.download = image.name;
  link.click();
}

export const FileUploaderActionsTemplate = () => {
  const [files, setFiles] = useState<FileUploaderItem[]>([image]);
  const [preview, setPreview] = useState(true);
  const [download, setDownload] = useState(true);
  const [remove, setRemove] = useState(false);

  return (
    <StoryDemoGrid>
      <StoryDemoDescription>
        <code>disabled</code> отключает выбор новых файлов. Доступность кнопок в строках задаётся отдельно через{' '}
        <code>slotProps.item.slotProps</code>. В этом примере можно разрешить просмотр и скачивание, а удаление оставить
        заблокированным.
      </StoryDemoDescription>
      <CheckBox checked={preview} onChange={(event) => setPreview(event.currentTarget.checked)}>
        Разрешить просмотр
      </CheckBox>
      <CheckBox checked={download} onChange={(event) => setDownload(event.currentTarget.checked)}>
        Разрешить скачивание
      </CheckBox>
      <CheckBox checked={remove} onChange={(event) => setRemove(event.currentTarget.checked)}>
        Разрешить удаление
      </CheckBox>
      <FileUploader
        disabled
        files={files}
        onFilesChange={setFiles}
        onFilePreview={() => window.open(imageUrl, '_blank', 'noopener,noreferrer')}
        onFileDownload={downloadImage}
        slotProps={{
          item: {
            slotProps: {
              preview: { disabled: !preview },
              download: { disabled: !download },
              remove: { disabled: !remove },
            },
          },
        }}
      />
      {!files.length && (
        <RestoreButton type="button" onClick={() => setFiles([image])}>
          Вернуть файл
        </RestoreButton>
      )}
    </StoryDemoGrid>
  );
};
