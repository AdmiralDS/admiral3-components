import styled, { css } from 'styled-components';

const treeLayout = css`
  display: grid;
  grid-template-columns: minmax(0, 1fr);
`;

export const StyledTreeView = styled.div<{ $gap: number }>`
  &:not([hidden]) {
    ${treeLayout}
  }

  &[hidden]:not([hidden='until-found']) {
    display: none;
  }

  row-gap: ${({ $gap }) => $gap}px;
  box-sizing: border-box;
  inline-size: 768px;
  max-inline-size: 100%;
  min-inline-size: 0;
`;

export const TreeViewGroup = styled.div`
  ${treeLayout}
  row-gap: inherit;
`;
