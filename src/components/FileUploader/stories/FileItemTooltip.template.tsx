import { FileItem, type FileItemProps } from '@admiral-ds/admiral3-components';

import { StoryDemoDescription, StoryDemoGrid } from '../../stories/StoryContainers';

export const FileItemTooltipTemplate = (args: FileItemProps) => (
  <StoryDemoGrid $maxWidth="240px">
    <StoryDemoDescription>
      Наведите указатель на обрезанное имя файла, чтобы увидеть его целиком. На устройствах без наведения этот сценарий
      недоступен.
    </StoryDemoDescription>
    <FileItem {...args} item={{ name: 'Финальный отчёт по результатам проекта за декабрь.pdf', size: 2_500_000 }} />
    <FileItem {...args} item={{ name: 'Отчёт.pdf', size: 2_500_000 }} />
  </StoryDemoGrid>
);
