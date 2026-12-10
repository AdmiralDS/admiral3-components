import { useEffect, useState } from 'react';

import styled from 'styled-components';

import { Button, FileItem, type FileItemProps } from '@admiral-ds/admiral3-components';

import { StoryDemoDescription, StoryDemoGrid } from '../../stories/StoryContainers';

const StartButton = styled(Button)`
  justify-self: start;
`;

export const FileItemUploadProgressTemplate = (args: FileItemProps) => {
  const [progress, setProgress] = useState<number | null>(null);
  const [removed, setRemoved] = useState(false);
  const status = progress === null ? 'queue' : progress < 100 ? 'loading' : 'uploaded';

  useEffect(() => {
    if (progress === null || progress >= 100) return;

    const timer = setTimeout(() => setProgress(progress + 10), 250);

    return () => clearTimeout(timer);
  }, [progress]);

  const handleStart = () => {
    setRemoved(false);
    setProgress(0);
  };

  const handleRemove = () => {
    setRemoved(true);
    setProgress(null);
  };

  return (
    <StoryDemoGrid>
      <StoryDemoDescription>
        Начните загрузку и удалите файл, пока полоса прогресса видна. В примере загрузку имитирует таймер. В приложении
        задайте <code>item.status: 'loading'</code> и обновляйте <code>item.progress</code> от 0 до 100. По завершении
        установите <code>uploaded</code>. В <code>onRemove</code> отмените загрузку и уберите файл из списка.
      </StoryDemoDescription>
      <StartButton type="button" disabled={status === 'loading'} onClick={handleStart}>
        Начать загрузку
      </StartButton>
      {!removed && (
        <FileItem
          {...args}
          item={{ ...args.item, status, progress: progress ?? undefined }}
          onRemove={status === 'loading' ? handleRemove : undefined}
        />
      )}
    </StoryDemoGrid>
  );
};
