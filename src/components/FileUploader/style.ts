import styled from 'styled-components';

import type { FileItemDimension } from './FileItem';
import { FILE_ITEM_LIST_GAP } from './FileItemList/constants';

export const StyledFileUploader = styled.div<{ $dimension: FileItemDimension }>`
  display: grid;
  gap: ${({ $dimension }) => FILE_ITEM_LIST_GAP[$dimension]}px;
  min-width: 0;
`;
