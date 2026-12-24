import { useState } from 'react';

import styled from 'styled-components';

import { FileItem } from '@admiral-ds/admiral3-components';

import imageUrl from './Cyberpunk.jpg?url&no-inline';

const Example = styled.div`
  display: grid;
  gap: 16px;
  width: 280px;
  max-width: 100%;
`;

const Preview = styled.img`
  display: block;
  width: 100%;
`;

const photo = { name: 'Cyberpunk.jpg', size: 932_645, previewUrl: imageUrl };

function downloadPhoto() {
  const link = document.createElement('a');
  link.href = imageUrl;
  link.download = photo.name;
  link.click();
}

export function FileItemDirtyTemplate() {
  const [previewOpen, setPreviewOpen] = useState(false);
  const [removed, setRemoved] = useState(false);

  const handlePreview = () => setPreviewOpen(true);
  const handleRemove = () => setRemoved(true);

  return (
    <Example>
      <FileItem dimension="l" item={{ name: 'Отчёт.pdf', size: 2_500_000 }} />
      <FileItem
        dimension="l"
        item={{ name: 'Финальный отчёт по результатам проекта за декабрь.pdf', size: 2_500_000 }}
      />
      {!removed && (
        <>
          <FileItem
            dimension="l"
            item={photo}
            onPreview={handlePreview}
            onDownload={downloadPhoto}
            onRemove={handleRemove}
          />
          {previewOpen && <Preview src={imageUrl} alt={`Предпросмотр ${photo.name}`} />}
        </>
      )}
    </Example>
  );
}
