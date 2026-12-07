import { useId, useState } from 'react';

import { DocumentsFolderOutline } from '@admiral-ds/admiral3-icons';
import styled from 'styled-components';

import { TreeItem } from '../../src/components/_internal/TreeItem/TreeItem';

const NarrowTree = styled.div`
  inline-size: 288px;
  min-inline-size: 0;
  max-inline-size: 100%;
`;

const DeepBranch = ({ level, idPrefix }: { level: number; idPrefix: string }) => {
  const [expanded, setExpanded] = useState(true);
  const childGroupId = `${idPrefix}-${level}`;

  if (level === 12) {
    return (
      <TreeItem
        id="leaf"
        label="Глубоко вложенный документ"
        icon={<DocumentsFolderOutline />}
        level={level}
        positionInSet={1}
        setSize={1}
        tabIndex={0}
        checkbox={{ checked: false, onCheck: () => {} }}
      />
    );
  }

  return (
    <>
      <TreeItem
        id={childGroupId}
        label={`Уровень ${level}`}
        level={level}
        positionInSet={1}
        setSize={1}
        tabIndex={-1}
        expansion={{ expanded, childGroupId, onExpandedChange: setExpanded }}
      />
      {expanded && (
        <div id={childGroupId} role="group">
          <DeepBranch level={level + 1} idPrefix={idPrefix} />
        </div>
      )}
    </>
  );
};

export const TreeItemOverflowDirtyTemplate = () => {
  const idPrefix = useId();

  return (
    <NarrowTree role="tree" aria-label="Глубокое дерево" aria-multiselectable="true">
      <DeepBranch level={1} idPrefix={idPrefix} />
    </NarrowTree>
  );
};
