import { useState } from 'react';

import { Button, TreeView, type TreeViewProps } from '@admiral-ds/admiral3-components';

export const TreeViewControlledTemplate = (args: Pick<TreeViewProps, 'dimension' | 'collapseBehavior' | 'gap'>) => {
  const [expandedIds, setExpandedIds] = useState<string[]>(['documents']);
  const items = [
    {
      id: 'documents',
      label: 'Документы',
      children: [{ id: 'reports', label: 'Отчёты', children: [{ id: 'annual', label: 'Годовой отчёт' }] }],
    },
  ];

  return (
    <div>
      <Button onClick={() => setExpandedIds(['documents', 'reports'])}>Раскрыть всё</Button>
      <TreeView
        {...args}
        aria-label="Дерево документов"
        items={items}
        expandedIds={expandedIds}
        onExpandedChange={setExpandedIds}
      />
    </div>
  );
};
