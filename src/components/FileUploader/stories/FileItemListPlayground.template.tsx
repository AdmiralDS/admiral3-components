import { FileItem, FileItemList, type FileItemListProps } from '@admiral-ds/admiral3-components';

import { StoryDemoDescription, StoryDemoGrid } from '../../stories/StoryContainers';

const files = [
  { name: 'Заявление.pdf', size: 125_000 },
  { name: 'Отчёт.xlsx', size: 340_000 },
  { name: 'Фото.jpg', size: 2_500_000 },
];

export const FileItemListPlaygroundTemplate = (args: FileItemListProps) => (
  <StoryDemoGrid $maxWidth="640px">
    <StoryDemoDescription>
      Передайте строки <code>FileItem</code> прямо в <code>FileItemList</code>. Список сам обернёт каждую строку в{' '}
      <code>li</code>. Передайте одинаковый <code>dimension</code> списку и строкам. Для размера M отступ между файлами
      составляет 12 px, для L — 16 px.
    </StoryDemoDescription>
    <StoryDemoDescription>
      При включённом <code>twoColumns</code> список сохраняет две колонки независимо от ширины контейнера. На узких
      экранах рекомендуем использовать одну колонку. Переключением режима управляет приложение.
    </StoryDemoDescription>
    <FileItemList {...args} aria-label="Вложения">
      {files.map((item) => (
        <FileItem key={item.name} dimension={args.dimension} item={item} />
      ))}
    </FileItemList>
  </StoryDemoGrid>
);
