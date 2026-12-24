import { useId, useState } from 'react';

import { FileUploader, type FileUploaderItem } from '@admiral-ds/admiral3-components';

import imageUrl from './Cyberpunk.jpg?url&no-inline';
import { StoryDemoDescription, StoryDemoGrid } from '../../stories/StoryContainers';

export const FileUploaderKeyboardTemplate = () => {
  const errorId = useId();
  const [error, setError] = useState('');
  const [files, setFiles] = useState<FileUploaderItem[]>([
    { id: 'photo', name: 'Cyberpunk.jpg', previewUrl: imageUrl, size: 932_645 },
  ]);

  function handleChange(items: FileUploaderItem[]) {
    const accepted = items.filter(({ file }) => {
      if (!file) return true;
      const mimeType = file.type.split(';', 1)[0].trim().toLowerCase();
      return mimeType === 'image/jpeg' || mimeType === 'image/png';
    });
    setError(
      accepted.length < items.length
        ? 'Не удалось добавить один или несколько файлов. Выберите изображения в формате JPEG или PNG.'
        : '',
    );
    setFiles(accepted);
  }

  function preview(item: FileUploaderItem) {
    if (item.previewUrl) {
      window.open(item.previewUrl, '_blank', 'noopener,noreferrer');
      return;
    }
    if (!item.file) return;
    const url = URL.createObjectURL(item.file);
    window.open(url, '_blank', 'noopener,noreferrer');
    setTimeout(() => URL.revokeObjectURL(url), 60_000);
  }

  return (
    <StoryDemoGrid>
      <StoryDemoDescription>
        Нажмите Tab, чтобы перейти к полю. Enter или пробел откроет окно выбора изображений. После выбора фокус
        останется на поле.
      </StoryDemoDescription>
      <StoryDemoDescription>
        Следующее нажатие Tab переведёт фокус на имя файла, затем на кнопку удаления и далее к следующему файлу. Нажмите
        Enter или пробел на имени для просмотра в новой вкладке или на кнопке удаления, чтобы убрать файл.
      </StoryDemoDescription>
      <StoryDemoDescription>
        После удаления фокус перейдёт на следующий файл, а если удалили последний — на предыдущий. Нажмите Enter или
        пробел, чтобы открыть файл, или Tab, чтобы перейти к кнопке удаления. Если список пуст, фокус вернётся на поле
        выбора.
      </StoryDemoDescription>
      <FileUploader
        accept="image/jpeg,image/png"
        aria-describedby={error ? errorId : undefined}
        dropAreaText="Перетащите изображения в формате JPEG или PNG в эту область или выберите их на устройстве"
        files={files}
        onFilesChange={handleChange}
        onFilePreview={preview}
        slotProps={{ item: { dimension: 'l' } }}
      />
      {error && (
        <StoryDemoDescription id={errorId} role="status">
          {error}
        </StoryDemoDescription>
      )}
    </StoryDemoGrid>
  );
};
