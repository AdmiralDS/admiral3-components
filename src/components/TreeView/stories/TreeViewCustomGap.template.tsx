import styled from 'styled-components';

import { TreeView } from '@admiral-ds/admiral3-components';

const Examples = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 240px), 1fr));
  gap: 16px;
  max-inline-size: 768px;
  min-inline-size: 0;
`;

export const TreeViewCustomGapTemplate = () => {
  const items = [
    {
      id: 'documents',
      label: 'Документы',
      children: [
        { id: 'reports', label: 'Отчёты' },
        { id: 'agreements', label: 'Договоры' },
        { id: 'invoices', label: 'Счета' },
        { id: 'letters', label: 'Письма' },
      ],
    },
    { id: 'archive', label: 'Архив' },
    { id: 'drafts', label: 'Черновики' },
  ];

  return (
    <Examples>
      <div>
        <p>Интервал по умолчанию: 4 px</p>
        <TreeView aria-label="Интервал 4 пикселя" items={items} defaultExpandedIds={['documents']} />
      </div>
      <div>
        <p>Настроенный интервал: 8 px</p>
        <TreeView aria-label="Интервал 8 пикселей" items={items} defaultExpandedIds={['documents']} gap={8} />
      </div>
    </Examples>
  );
};
