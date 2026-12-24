import { FileItem, type FileItemProps } from '@admiral-ds/admiral3-components';

import { StoryDemoDescription, StoryDemoGrid } from '../../stories/StoryContainers';

export const FileItemPlaygroundTemplate = (args: FileItemProps) => (
  <StoryDemoGrid>
    <StoryDemoDescription>
      В размере <code>m</code> справа от имени указан размер файла. Если размер неизвестен, вместо него виден формат. В
      размере <code>l</code> формат и размер расположены под именем. Чтобы задать свою подпись формата в любом размере,
      используйте <code>formatFileTypeInfo</code>.
    </StoryDemoDescription>
    <FileItem {...args} />
  </StoryDemoGrid>
);
