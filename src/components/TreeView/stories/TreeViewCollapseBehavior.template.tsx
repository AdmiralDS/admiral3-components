import styled from 'styled-components';

import { TreeView, type TreeViewProps } from '@admiral-ds/admiral3-components';

const Examples = styled.div`
  display: grid;
  gap: 16px;
  min-inline-size: 0;
`;

export const TreeViewCollapseBehaviorTemplate = ({ dimension, gap }: Pick<TreeViewProps, 'dimension' | 'gap'>) => {
  const items = [
    {
      id: 'documents',
      label: 'Документы',
      children: [{ id: 'reports', label: 'Отчёты', children: [{ id: 'annual', label: 'Годовой отчёт' }] }],
    },
  ];
  const defaultExpandedIds = ['documents', 'reports'];

  return (
    <Examples>
      <div>
        <p>preserve — сохраняет раскрытие потомков</p>
        <TreeView
          aria-label="Сохранение раскрытия потомков"
          items={items}
          dimension={dimension}
          gap={gap}
          collapseBehavior="preserve"
          defaultExpandedIds={defaultExpandedIds}
        />
      </div>
      <div>
        <p>reset — сбрасывает раскрытие потомков</p>
        <TreeView
          aria-label="Сброс раскрытия потомков"
          items={items}
          dimension={dimension}
          gap={gap}
          collapseBehavior="reset"
          defaultExpandedIds={defaultExpandedIds}
        />
      </div>
    </Examples>
  );
};
