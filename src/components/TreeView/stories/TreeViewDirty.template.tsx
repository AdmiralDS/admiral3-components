import { useState } from 'react';

import { TreeView, type TreeNode } from '@admiral-ds/admiral3-components';

const deepNode = Array.from({ length: 10 }).reduce<TreeNode>(
  (child, _, index) => ({ id: `level-${index}`, label: `Уровень ${index + 1}`, children: [child] }),
  { id: 'deep', label: 'Глубокий узел с длинной подписью для проверки переноса строки' },
);
const documents: TreeNode = {
  id: 'documents',
  label: 'Документы',
  variant: 'header',
  children: [{ id: 'reports', label: 'Отчёты', children: [{ id: 'annual', label: 'Годовой отчёт' }] }, deepNode],
};
const archive = { id: 'archive', label: 'Архив' };
const replacements = [
  { id: 'new-documents', label: 'Новые документы' },
  { id: 'new-archive', label: 'Новый архив' },
];
const initialExpandedIds = ['documents', 'reports', ...Array.from({ length: 10 }, (_, index) => `level-${index}`)];

export const TreeViewDirtyTemplate = () => {
  const [items, setItems] = useState<readonly TreeNode[]>([documents, archive]);
  const [expandedIds, setExpandedIds] = useState(initialExpandedIds);

  return (
    <div>
      <button type="button">Перед деревом</button>
      <TreeView
        aria-label="Проверка TreeView"
        items={items}
        gap={8}
        expandedIds={expandedIds}
        onExpandedChange={setExpandedIds}
        onKeyDown={(event) => {
          if (event.key === 'F2') {
            event.preventDefault();
            setExpandedIds([]);
          } else if (event.key === 'Delete') {
            event.preventDefault();
            setItems([archive]);
          } else if (event.key === 'F4') {
            event.preventDefault();
            setItems(replacements);
          }
        }}
      />
      <button type="button" onClick={() => setItems([archive])}>
        Удалить документы
      </button>
    </div>
  );
};
