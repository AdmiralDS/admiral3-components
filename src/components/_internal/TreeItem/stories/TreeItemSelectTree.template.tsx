import { useId, useState } from 'react';

import { ExampleGroup } from './style';
import { RegisteredTreeItem, TreeItemExample } from './TreeItemExample';
import type { TreeItemProps } from '../types';

export const TreeItemSelectTreeTemplate = ({ dimension = 's' }: Pick<TreeItemProps, 'dimension'>) => {
  const childGroupId = useId();
  const archiveChildGroupId = useId();
  const [expanded, setExpanded] = useState(true);
  const [archiveExpanded, setArchiveExpanded] = useState(false);
  const [agreementsChecked, setAgreementsChecked] = useState(true);
  const [reportsChecked, setReportsChecked] = useState(false);
  const [highlighted, setHighlighted] = useState<string>();
  const documentsExpansion = { expanded, childGroupId, onExpandedChange: setExpanded };
  const archiveExpansion = {
    expanded: archiveExpanded,
    childGroupId: archiveChildGroupId,
    onExpandedChange: setArchiveExpanded,
  };
  const checked = agreementsChecked === reportsChecked ? agreementsChecked : 'mixed';
  const entryItemId = expanded && checked === 'mixed' ? (agreementsChecked ? 'agreements' : 'reports') : 'documents';
  const handleDocumentsCheck = (id: string) => {
    setAgreementsChecked(checked !== true);
    setReportsChecked(checked !== true);
    setHighlighted(id);
  };
  const disabledCheckbox = { checked: false, disabledReason: 'Выбор недоступен', onCheck: () => {} };

  return (
    <TreeItemExample
      label="Select Tree"
      multiselectable
      entryItemId={entryItemId}
      expandableItems={[
        { id: 'documents', childIds: ['agreements', 'reports'], ...documentsExpansion },
        { id: 'archive', childIds: ['archived'], ...archiveExpansion },
      ]}
      onLeave={() => setHighlighted(undefined)}
    >
      {(navigation) => (
        <>
          <RegisteredTreeItem
            navigation={navigation}
            id="documents"
            label="Документы"
            variant="header"
            dimension={dimension}
            level={1}
            positionInSet={1}
            setSize={2}
            checkbox={{ checked, highlighted: highlighted === 'documents', onCheck: handleDocumentsCheck }}
            expansion={documentsExpansion}
          />
          {expanded && (
            <ExampleGroup id={childGroupId}>
              <RegisteredTreeItem
                navigation={navigation}
                id="agreements"
                label="Договоры"
                dimension={dimension}
                level={2}
                positionInSet={1}
                setSize={2}
                checkbox={{
                  checked: agreementsChecked,
                  highlighted: highlighted === 'agreements',
                  onCheck: (id) => {
                    setAgreementsChecked(!agreementsChecked);
                    setHighlighted(id);
                  },
                }}
              />
              <RegisteredTreeItem
                navigation={navigation}
                id="reports"
                label="Отчёты"
                dimension={dimension}
                level={2}
                positionInSet={2}
                setSize={2}
                checkbox={{
                  checked: reportsChecked,
                  highlighted: highlighted === 'reports',
                  onCheck: (id) => {
                    setReportsChecked(!reportsChecked);
                    setHighlighted(id);
                  },
                }}
              />
            </ExampleGroup>
          )}
          <RegisteredTreeItem
            navigation={navigation}
            id="archive"
            label="Архив"
            variant="header"
            dimension={dimension}
            level={1}
            positionInSet={2}
            setSize={2}
            checkbox={disabledCheckbox}
            expansion={archiveExpansion}
          />
          {archiveExpanded && (
            <ExampleGroup id={archiveChildGroupId}>
              <RegisteredTreeItem
                navigation={navigation}
                id="archived"
                label="Архивные документы"
                dimension={dimension}
                level={2}
                positionInSet={1}
                setSize={1}
                checkbox={disabledCheckbox}
              />
            </ExampleGroup>
          )}
        </>
      )}
    </TreeItemExample>
  );
};
