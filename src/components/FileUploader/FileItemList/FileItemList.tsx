import { Children, forwardRef } from 'react';

import { StyledFileItemList } from './style';
import type { FileItemListProps } from './types';

/** Список файлов. Каждый переданный напрямую FileItem оборачивается в отдельный li. */
export const FileItemList = forwardRef<HTMLUListElement, FileItemListProps>(
  ({ dimension = 'm', twoColumns = false, children, ...props }, ref) => (
    <StyledFileItemList ref={ref} role="list" $dimension={dimension} $twoColumns={twoColumns} {...props}>
      {Children.map(children, (child) => (child == null ? null : <li>{child}</li>))}
    </StyledFileItemList>
  ),
);

FileItemList.displayName = 'FileItemList';
