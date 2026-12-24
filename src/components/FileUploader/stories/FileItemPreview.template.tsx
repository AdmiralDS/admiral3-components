import { FileItem, type FileItemProps } from '@admiral-ds/admiral3-components';

import imageUrl from './Cyberpunk.jpg?url&no-inline';
import { StoryDemoDescription, StoryDemoGrid } from '../../stories/StoryContainers';

export const FileItemPreviewTemplate = (args: FileItemProps) => (
  <StoryDemoGrid>
    <StoryDemoDescription>
      Для миниатюры уже загруженного файла задайте <code>item.previewUrl</code>. Для локальных JPG, JPEG и PNG
      достаточно передать <code>item.file</code>. Чтобы открывать файл по нажатию на имя или миниатюру, передайте{' '}
      <code>onPreview</code>. В примере обработчик открывает изображение в браузере. Во второй строке миниатюра скрыта
      через <code>item.showThumbnail: false</code>. Если изображение не загрузится, вместо него появится иконка файла.
    </StoryDemoDescription>
    <FileItem
      {...args}
      item={{ name: 'Cyberpunk.jpg', previewUrl: imageUrl, size: 932_645 }}
      onPreview={() => window.open(imageUrl, '_blank', 'noopener,noreferrer')}
    />
    <FileItem {...args} item={{ name: 'Без миниатюры.pdf', size: 250_000, showThumbnail: false }} />
  </StoryDemoGrid>
);
