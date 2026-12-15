import { useId, useRef, useState } from 'react';

import styled from 'styled-components';

import { useRovingFocus } from '@admiral-ds/admiral3-components';

import { RegisteredTreeItem } from './TreeItemExample';
import { TreeItem } from '../TreeItem';

const SampleTree = styled.div`
  inline-size: 12rem;
  max-inline-size: 100%;
  min-inline-size: 0;

  .example-truncated-label {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
`;

export const TreeItemNavigationDirtyTemplate = () => {
  const childGroupId = useId();
  const containerRef = useRef<HTMLDivElement>(null);
  const navigation = useRovingFocus<HTMLDivElement, string>({ containerRef, navigationAxis: 'vertical', loop: false });
  const [selected, setSelected] = useState('branch');
  const [expanded, setExpanded] = useState(false);
  const [checked, setChecked] = useState<boolean | 'mixed'>('mixed');
  const longLabel = 'Длинная подпись узла, которая занимает несколько строк на узком экране';

  return (
    <>
      <button type="button">Перед деревом</button>
      <SampleTree
        ref={containerRef}
        role="tree"
        aria-label="Выбор строки"
        onFocus={navigation.onFocus}
        onBlur={navigation.onBlur}
        onKeyDown={navigation.onKeyDown}
      >
        <RegisteredTreeItem
          navigation={navigation}
          id="branch"
          label="Ветка"
          variant="header"
          level={1}
          positionInSet={1}
          setSize={3}
          selection={{ selected: selected === 'branch', onSelect: setSelected }}
          expansion={{ expanded, childGroupId, onExpandedChange: setExpanded }}
        />
        {expanded && (
          <div id={childGroupId} role="group">
            <RegisteredTreeItem
              navigation={navigation}
              id="child"
              label="Потомок"
              dimension="s"
              level={2}
              positionInSet={1}
              setSize={1}
              selection={{ selected: selected === 'child', onSelect: setSelected }}
            />
          </div>
        )}
        <RegisteredTreeItem
          navigation={navigation}
          id="wrap"
          label={longLabel}
          dimension="xs"
          level={1}
          positionInSet={2}
          setSize={3}
          selection={{ selected: selected === 'wrap', onSelect: setSelected }}
        />
        <RegisteredTreeItem
          navigation={navigation}
          id="ellipsis"
          label={`${longLabel} с троеточием`}
          dimension="xs"
          labelProps={{ className: 'example-truncated-label' }}
          level={1}
          positionInSet={3}
          setSize={3}
          selection={{ selected: selected === 'ellipsis', onSelect: setSelected }}
        />
      </SampleTree>
      <button type="button">После дерева</button>
      <SampleTree role="tree" aria-label="Выбор чекбокса" aria-multiselectable="true">
        <TreeItem
          id="check"
          label="Чекбокс"
          level={1}
          positionInSet={1}
          setSize={1}
          tabIndex={0}
          checkbox={{ checked, onCheck: () => setChecked(checked !== true) }}
        />
      </SampleTree>
    </>
  );
};
