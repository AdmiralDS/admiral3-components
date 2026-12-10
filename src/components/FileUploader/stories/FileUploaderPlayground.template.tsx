import { FileUploader, type FileUploaderProps } from '@admiral-ds/admiral3-components';

import { StoryDemoDescription, StoryDemoGrid } from '../../stories/StoryContainers';

export const FileUploaderPlaygroundTemplate = (args: FileUploaderProps) => (
  <StoryDemoGrid>
    <StoryDemoDescription>
      Выберите файлы или перетащите их в поле. По умолчанию новые файлы добавляются к списку. При{' '}
      <code>multiple=false</code> новый выбор заменяет список. Для удаления нажмите кнопку справа от имени. Отправку на
      сервер и обновление статусов выполняет приложение.
    </StoryDemoDescription>
    <FileUploader {...args} />
  </StoryDemoGrid>
);
