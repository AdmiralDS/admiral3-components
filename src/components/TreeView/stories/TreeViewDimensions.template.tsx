import styled from 'styled-components';

import { TreeView } from '@admiral-ds/admiral3-components';

import { TREE_VIEW_DIMENSIONS } from '../constants';

const Examples = styled.div`
  display: grid;
  gap: 16px;
  min-inline-size: 0;
  max-inline-size: 100%;
`;

export const TreeViewDimensionsTemplate = () => {
  const items = [
    {
      id: 'documents',
      label: 'Документы проекта и сопроводительные материалы',
      variant: 'header',
      children: [{ id: 'report', label: 'Отчёт за текущий период' }],
    },
  ] as const;

  return (
    <Examples>
      {TREE_VIEW_DIMENSIONS.map((dimension) => (
        <TreeView
          key={dimension}
          aria-label={`Размер ${dimension}`}
          items={items}
          dimension={dimension}
          defaultExpandedIds={['documents']}
        />
      ))}
    </Examples>
  );
};
