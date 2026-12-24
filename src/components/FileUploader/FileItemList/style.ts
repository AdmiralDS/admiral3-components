import styled from 'styled-components';

import { FILE_ITEM_LIST_GAP } from './constants';
import type { FileItemDimension } from '../FileItem';

export const StyledFileItemList = styled.ul<{ $dimension: FileItemDimension; $twoColumns: boolean }>`
  display: grid;
  gap: ${({ $dimension }) => FILE_ITEM_LIST_GAP[$dimension]}px;
  grid-template-columns: ${({ $twoColumns }) => ($twoColumns ? 'repeat(2, minmax(0, 1fr))' : 'minmax(0, 1fr)')};
  list-style: none;
  padding: 0;
  margin: 0;

  > li {
    min-width: 0;
  }
`;
