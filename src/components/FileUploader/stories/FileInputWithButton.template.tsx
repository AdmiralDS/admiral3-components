import { SystemAttachFileOutline } from '@admiral-ds/admiral3-icons';

import { Button, FileInput, type FileInputProps } from '@admiral-ds/admiral3-components';

import { StoryDemoDescription, StoryDemoGrid } from '../../stories/StoryContainers';

export const FileInputWithButtonTemplate = (args: FileInputProps) => (
  <StoryDemoGrid>
    <StoryDemoDescription>
      Чтобы заменить зону перетаскивания своей кнопкой, передайте <code>renderCustomFileInput</code>. Привяжите{' '}
      <code>openFileDialog</code> к нажатию и передайте кнопке <code>disabled</code>. Нажмите кнопку мышью, клавишей
      Enter или пробелом, чтобы открыть окно выбора файлов.
    </StoryDemoDescription>
    <FileInput
      {...args}
      aria-label="Файлы для загрузки"
      renderCustomFileInput={({ disabled, openFileDialog }) => (
        <Button disabled={disabled} onClick={openFileDialog}>
          <SystemAttachFileOutline aria-hidden />
          Выбрать файлы
        </Button>
      )}
    />
  </StoryDemoGrid>
);
