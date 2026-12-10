import { FileInput, type FileInputProps } from '@admiral-ds/admiral3-components';

import { StoryDemoDescription, StoryDemoGrid } from '../../stories/StoryContainers';

export const FileInputPlaygroundTemplate = (args: FileInputProps) => (
  <StoryDemoGrid>
    <StoryDemoDescription>
      Перетащите файлы в область выбора или откройте системное окно щелчком, клавишей Enter или пробелом. Минимальная
      ширина области — 240 px. После выбора фокус остаётся на поле.
    </StoryDemoDescription>
    <StoryDemoDescription>
      В обоих случаях читайте файлы из <code>event.currentTarget.files</code> в <code>onChange</code>. При
      перетаскивании поле вызывает обработчик один раз, если принят хотя бы один файл. Событие <code>input</code>{' '}
      возникает только при выборе через диалог.
    </StoryDemoDescription>
    <FileInput {...args} />
  </StoryDemoGrid>
);
