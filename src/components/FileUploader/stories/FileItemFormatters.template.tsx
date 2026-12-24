import { DocumentsDocOkOutline, DocumentsFilePDFOutline } from '@admiral-ds/admiral3-icons';

import { FileItem, type FileItemProps } from '@admiral-ds/admiral3-components';

import { StoryDemoDescription, StoryDemoGrid } from '../../stories/StoryContainers';

export const FileItemFormattersTemplate = (args: FileItemProps) => (
  <StoryDemoGrid>
    <StoryDemoDescription>
      <code>formatFileSizeInfo</code> получает размер в байтах и возвращает подпись. <code>formatFileTypeInfo</code> и{' '}
      <code>formatFileTypeIcon</code> получают нормализованный MIME-тип и возвращают подпись типа и компонент иконки
      соответственно.
    </StoryDemoDescription>
    <FileItem
      {...args}
      item={{ name: 'Отчёт.pdf', fileType: 'application/pdf', size: 2_500_000 }}
      formatFileSizeInfo={(bytes) => `${bytes.toLocaleString('ru-RU')} B`}
      formatFileTypeInfo={(type) => (type === 'application/pdf' ? 'PDF-документ' : 'Документ')}
      formatFileTypeIcon={(type) => (type === 'application/pdf' ? DocumentsFilePDFOutline : DocumentsDocOkOutline)}
    />
  </StoryDemoGrid>
);
