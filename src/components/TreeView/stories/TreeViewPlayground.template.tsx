import { DocumentsFolderOutline } from '@admiral-ds/admiral3-icons';

import { TreeView, type TreeViewProps } from '@admiral-ds/admiral3-components';

export const TreeViewPlaygroundTemplate = (args: Pick<TreeViewProps, 'dimension' | 'collapseBehavior' | 'gap'>) => {
  const items = [
    {
      id: 'documents',
      label: 'Документы',
      variant: 'header',
      icon: <DocumentsFolderOutline />,
      children: [
        {
          id: 'agreement',
          label: 'Договор',
          icon: <DocumentsFolderOutline />,
          children: [{ id: 'reports', label: 'Отчёты', icon: <DocumentsFolderOutline /> }],
        },
      ],
    },
    { id: 'archive', label: 'Архив', icon: <DocumentsFolderOutline /> },
  ] as const;

  return <TreeView {...args} aria-label="Дерево документов" items={items} defaultExpandedIds={['documents']} />;
};
