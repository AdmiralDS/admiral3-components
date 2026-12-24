import { useState } from 'react';

import styled from 'styled-components';

import { Button, FileItem, type FileItemProps } from '@admiral-ds/admiral3-components';

import imageUrl from './Cyberpunk.jpg?url&no-inline';
import { StoryDemoDescription, StoryDemoGrid } from '../../stories/StoryContainers';

const RestoreButton = styled(Button)`
  justify-self: start;
`;

const item = { name: 'Cyberpunk.jpg', fileType: 'image/jpeg', size: 932_645 };

function downloadFile() {
  const link = document.createElement('a');
  link.href = imageUrl;
  link.download = item.name;
  link.click();
}

export const FileItemActionsTemplate = (args: FileItemProps) => {
  const [removed, setRemoved] = useState(false);

  return (
    <StoryDemoGrid>
      <StoryDemoDescription>
        Передайте <code>onDownload</code>, чтобы показать кнопку скачивания загруженного файла, и <code>onRemove</code>,
        чтобы показать кнопку удаления. Удаление доступно в любом состоянии при наличии обработчика. В примере первая
        кнопка скачивает JPEG, вторая убирает строку. Через <code>slotProps</code> можно задать атрибуты кнопок.
        Например, <code>slotProps.remove.onClick</code> заменяет обработчик <code>onRemove</code>.
      </StoryDemoDescription>
      {removed ? (
        <RestoreButton type="button" onClick={() => setRemoved(false)}>
          Вернуть файл
        </RestoreButton>
      ) : (
        <FileItem
          {...args}
          item={item}
          onDownload={downloadFile}
          onRemove={() => setRemoved(true)}
          slotProps={{
            download: { title: 'Скачать оригинал JPEG' },
            remove: { 'aria-label': `Убрать ${item.name} из списка` },
          }}
        />
      )}
    </StoryDemoGrid>
  );
};
