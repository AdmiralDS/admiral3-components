import { useId, useState } from 'react';

import { DocumentsFolderOutline } from '@admiral-ds/admiral3-icons';

import { ExampleGroup } from './style';
import { RegisteredTreeItem, TreeItemExample } from './TreeItemExample';
import type { TreeItemProps } from '../types';

export const TreeItemTreeViewTemplate = ({ dimension = 'm' }: Pick<TreeItemProps, 'dimension'>) => {
  const childGroupId = useId();
  const [selected, setSelected] = useState<string>();
  const [expanded, setExpanded] = useState(true);
  const documentsExpansion = { expanded, childGroupId, onExpandedChange: setExpanded };
  const getSelection = (id: string) => ({ selected: selected === id, onSelect: setSelected });
  const icon = <DocumentsFolderOutline />;

  return (
    <TreeItemExample
      label="TreeView"
      entryItemId={(expanded && selected) || 'documents'}
      expandableItems={[{ id: 'documents', childIds: ['reports'], ...documentsExpansion }]}
      onLeave={() => setSelected(undefined)}
    >
      {(navigation) => (
        <>
          <RegisteredTreeItem
            navigation={navigation}
            id="documents"
            label="Документы"
            icon={icon}
            variant="header"
            dimension={dimension}
            level={1}
            positionInSet={1}
            setSize={1}
            selection={getSelection('documents')}
            expansion={documentsExpansion}
          />
          {expanded && (
            <ExampleGroup id={childGroupId}>
              <RegisteredTreeItem
                navigation={navigation}
                id="reports"
                label="Отчёты и сопроводительные документы за предыдущий период. На узком экране подпись переносится на несколько строк."
                icon={icon}
                dimension={dimension}
                level={2}
                positionInSet={1}
                setSize={1}
                selection={getSelection('reports')}
              />
            </ExampleGroup>
          )}
        </>
      )}
    </TreeItemExample>
  );
};
