import styled from 'styled-components';

const treeLayout = `
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 4px;
`;

export const ExampleTree = styled.div`
  ${treeLayout}
  inline-size: 768px;
  max-inline-size: 100%;
  min-inline-size: 0;
`;

export const ExampleGroup = styled.div.attrs({ role: 'group' })`
  ${treeLayout}
`;
