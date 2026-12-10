import styled from 'styled-components';

import { FileItem, type FileItemProps } from '@admiral-ds/admiral3-components';

import {
  VisualGroup,
  VisualGroups,
  VisualGroupTitle,
  VisualLabel,
  VisualLayout,
  VisualSample,
  VisualSamples,
  VisualSection,
  VisualTitle,
} from './VisualLayout';
import { FILE_ITEM_DIMENSIONS } from '../../../src/components/FileUploader/FileItem/constants';
import previewUrl from '../../../src/components/FileUploader/stories/Cyberpunk.jpg?url&no-inline';

const Sample = styled(VisualSample)<{ $width: number }>`
  width: ${({ $width }) => $width}px;
  align-items: stretch;
`;

const handleAction = () => undefined;

const sections: { title: string; sampleWidth: number; samples: { label: string; props: FileItemProps }[] }[] = [
  {
    title: 'States',
    sampleWidth: 260,
    samples: [
      { label: 'Queue', props: { item: { name: 'Материалы.zip', size: 9_000_000, status: 'queue' } } },
      { label: 'Loading', props: { item: { name: 'Отчёт.pdf', size: 2_500_000, status: 'loading', progress: 50 } } },
      { label: 'Uploaded', props: { item: { name: 'Таблица.xlsx', size: 640_000, status: 'uploaded' } } },
      {
        label: 'Error',
        props: {
          item: {
            name: 'Заметки.txt',
            size: 9_200,
            status: 'error',
            progress: 50,
            errorMessage: 'Не удалось загрузить файл',
          },
        },
      },
    ],
  },
  {
    title: 'Display options',
    sampleWidth: 340,
    samples: [
      {
        label: 'Preview and actions',
        props: {
          item: { name: 'Cyberpunk.jpg', size: 932_645, previewUrl },
          onPreview: handleAction,
          onDownload: handleAction,
          onRemove: handleAction,
        },
      },
      {
        label: 'Without thumbnail',
        props: { item: { name: 'Отчёт.pdf', size: 2_500_000, showThumbnail: false } },
      },
      {
        label: 'Truncated name',
        props: { item: { name: 'Финальный отчёт по результатам проекта за декабрь.pdf', size: 2_500_000 } },
      },
    ],
  },
];

export const FileItemVisualTemplate = () => (
  <VisualLayout>
    {sections.map(({ title, sampleWidth, samples }) => (
      <VisualSection key={title}>
        <VisualTitle>{title}</VisualTitle>
        <VisualGroups>
          {FILE_ITEM_DIMENSIONS.map((dimension) => (
            <VisualGroup key={dimension}>
              <VisualGroupTitle>{`Size ${dimension}`}</VisualGroupTitle>
              <VisualSamples>
                {samples.map(({ label, props }) => (
                  <Sample key={label} $width={sampleWidth}>
                    <VisualLabel>{label}</VisualLabel>
                    <FileItem {...props} dimension={dimension} />
                  </Sample>
                ))}
              </VisualSamples>
            </VisualGroup>
          ))}
        </VisualGroups>
      </VisualSection>
    ))}
  </VisualLayout>
);
