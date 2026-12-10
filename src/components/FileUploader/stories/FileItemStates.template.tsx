import { useState } from 'react';

import styled from 'styled-components';

import { Button, FileItem, type FileItemData, type FileItemProps } from '@admiral-ds/admiral3-components';

import { StoryDemoDescription, StoryDemoGrid } from '../../stories/StoryContainers';

const RestoreButton = styled(Button)`
  justify-self: start;
`;

const initialFiles: FileItemData[] = [
  { name: 'Отчёт.pdf', size: 2_500_000, status: 'uploaded' },
  { name: 'Материалы.zip', size: 9_000_000, status: 'loading', progress: 50 },
  { name: 'Видео.mp4', size: 15_000_000, status: 'loading' },
  { name: 'Комментарии.txt', size: 9_200, status: 'queue' },
  {
    name: 'Презентация.pptx',
    size: 2_800_000,
    status: 'error',
    progress: 50,
  },
];

export const FileItemStatesTemplate = (args: FileItemProps) => {
  const [files, setFiles] = useState(initialFiles);
  return (
    <StoryDemoGrid>
      <StoryDemoDescription>
        Передайте состояние в <code>item.status</code>: <code>queue</code> для файла в очереди, <code>loading</code> во
        время загрузки, <code>uploaded</code> после завершения или <code>error</code> при ошибке. В состоянии{' '}
        <code>error</code> под строкой появится сообщение «Не удалось загрузить файл». Свой текст можно передать в{' '}
        <code>item.errorMessage</code>.
      </StoryDemoDescription>
      <StoryDemoDescription>
        Если процент загрузки неизвестен, не передавайте <code>item.progress</code>. У видео показан движущийся
        индикатор, у архива — 50%. При <code>item.progress = 0</code> полоса пока пуста. Файл можно удалить в любом
        состоянии.
      </StoryDemoDescription>
      {files.map((item) => (
        <FileItem
          key={item.name}
          {...args}
          item={item}
          onRemove={() => setFiles(files.filter((file) => file !== item))}
        />
      ))}
      {files.length < initialFiles.length && (
        <RestoreButton type="button" onClick={() => setFiles(initialFiles)}>
          Вернуть файлы
        </RestoreButton>
      )}
    </StoryDemoGrid>
  );
};
