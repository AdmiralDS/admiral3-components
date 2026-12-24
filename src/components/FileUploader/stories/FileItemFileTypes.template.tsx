import styled from 'styled-components';

import { FileItem, type FileItemData, type FileItemProps } from '@admiral-ds/admiral3-components';

import { StoryDemoDescription } from '../../stories/StoryContainers';

const Example = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 240px), 1fr));
  gap: 8px;
  width: min(100%, 640px);
`;

const Description = styled(StoryDemoDescription)`
  grid-column: 1 / -1;
  margin-block-end: 8px;
`;

const files: FileItemData[] = [
  { name: 'Фото.jpg', fileType: 'image/jpeg', size: 932_645 },
  { name: 'Отчёт.pdf', fileType: 'application/pdf', size: 2_500_000 },
  {
    name: 'Документ.docx',
    fileType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    size: 120_000,
  },
  {
    name: 'Таблица.xlsx',
    fileType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    size: 640_000,
  },
  {
    name: 'Презентация.pptx',
    fileType: 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
    size: 2_800_000,
  },
  { name: 'Заметки.txt', fileType: 'text/plain', size: 9_200 },
  { name: 'Данные.csv', fileType: 'text/csv', size: 24_000 },
  { name: 'Архив.zip', fileType: 'application/zip', size: 9_000_000 },
  { name: 'Файл.bin', fileType: 'application/octet-stream', size: 512_000 },
];

export const FileItemFileTypesTemplate = (args: FileItemProps) => (
  <Example>
    <Description>
      Иконка выбирается по MIME-типу или расширению имени файла. Для формата без отдельной иконки используется общая
      иконка <code>Doc Ok Outline</code>. Здесь показано по одному примеру на каждую стандартную иконку.
    </Description>
    {files.map((item) => (
      <FileItem key={item.name} {...args} item={item} />
    ))}
  </Example>
);
