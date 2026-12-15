import { DocumentsFolderOutline } from '@admiral-ds/admiral3-icons';
import styled from 'styled-components';

import { TreeView, type TreeNode } from '@admiral-ds/admiral3-components';

import {
  VisualGroup,
  VisualGroups,
  VisualGroupTitle,
  VisualLayout,
  VisualSample,
  VisualSamples,
  VisualSection,
  VisualTitle,
} from './VisualLayout';
import { TREE_VIEW_DIMENSIONS } from '../../../src/components/TreeView/constants';

const NarrowSample = styled(VisualSample)`
  inline-size: 288px;
`;

const items: readonly TreeNode[] = [
  {
    id: 'documents',
    label: 'Документы',
    variant: 'header',
    icon: <DocumentsFolderOutline />,
    children: [
      {
        id: 'reports',
        label: 'Отчёты и сопроводительные материалы за прошедший период',
        icon: <DocumentsFolderOutline />,
      },
    ],
  },
  { id: 'archive', label: 'Архив', children: [{ id: 'contract', label: 'Договор' }] },
];

export const TreeViewVisualTemplate = () => (
  <VisualLayout>
    <VisualSection>
      <VisualTitle>TreeView</VisualTitle>
      <VisualGroups>
        {TREE_VIEW_DIMENSIONS.map((dimension) => (
          <VisualGroup key={dimension}>
            <VisualGroupTitle>{dimension.toUpperCase()}</VisualGroupTitle>
            <VisualSamples>
              <NarrowSample>
                <TreeView
                  aria-label={`Дерево ${dimension}`}
                  items={items}
                  dimension={dimension}
                  expandedIds={['documents']}
                />
              </NarrowSample>
            </VisualSamples>
          </VisualGroup>
        ))}
      </VisualGroups>
    </VisualSection>
  </VisualLayout>
);
