import { useEffect, useState } from 'react';

import styled from 'styled-components';

import { Button, FileUploader, type FileUploaderItem } from '@admiral-ds/admiral3-components';

import { StoryDemoDescription } from '../../stories/StoryContainers';

const Example = styled.div`
  display: grid;
  gap: 16px;
  width: 100%;
  max-width: 480px;

  > button {
    justify-self: start;
  }
`;

const initialFiles: FileUploaderItem[] = [
  { id: 'report', name: 'Отчёт.pdf', size: 2_500_000, status: 'uploaded' },
  { id: 'archive', name: 'Материалы.zip', size: 9_000_000, status: 'queue' },
  { id: 'notes', name: 'Комментарии.txt', size: 9_200, status: 'queue' },
];

export const FileUploaderQueueTemplate = () => {
  const [files, setFiles] = useState(initialFiles);
  const [running, setRunning] = useState(false);
  const current = files.find((item) => item.status === 'queue' || item.status === 'loading');

  useEffect(() => {
    if (!running || !current) return;
    const timer = setTimeout(() => {
      const progress = (current.progress ?? 0) + 5;
      setFiles((items) =>
        items.map((item) =>
          item.id === current.id ? { ...item, progress, status: progress === 100 ? 'uploaded' : 'loading' } : item,
        ),
      );
    }, 250);
    return () => clearTimeout(timer);
  }, [running, current]);

  function handleChange(next: FileUploaderItem[]) {
    if (!current || !next.some((item) => item.id === current.id)) setRunning(false);
    setFiles(next.map((item) => (item.status ? item : { ...item, status: 'queue' })));
  }

  return (
    <Example>
      <StoryDemoDescription>
        Нажмите «Начать загрузку». Файлы загружаются по очереди. Пока загружается один файл, остальные ждут в состоянии{' '}
        <code>queue</code>. Удалите текущий файл, чтобы остановить очередь. Для продолжения снова нажмите «Начать
        загрузку».
      </StoryDemoDescription>
      <StoryDemoDescription>
        Очередью управляет приложение. В примере таймер имитирует загрузку без отправки файлов на сервер.
      </StoryDemoDescription>
      <FileUploader files={files} onFilesChange={handleChange} slotProps={{ item: { dimension: 'l' } }} />
      {current ? (
        <Button type="button" disabled={running} onClick={() => setRunning(true)}>
          {running ? 'Загрузка…' : 'Начать загрузку'}
        </Button>
      ) : (
        <Button
          type="button"
          onClick={() => {
            setRunning(false);
            setFiles(initialFiles);
          }}
        >
          Повторить пример
        </Button>
      )}
    </Example>
  );
};
