import { createRef } from 'react';

import { cleanup, render, screen, within } from '@testing-library/react';
import { afterEach, expect, it } from 'vitest';

import { FileItem, FileItemList } from '../index';

afterEach(cleanup);

it('wraps each visible file in a list item and forwards the list ref and attributes', () => {
  const ref = createRef<HTMLUListElement>();
  render(
    <FileItemList ref={ref} aria-label="Вложения">
      <FileItem item={{ name: 'first.pdf' }} />
      {null}
      {false}
      <FileItem item={{ name: 'second.pdf' }} />
    </FileItemList>,
  );

  const list = screen.getByRole('list', { name: 'Вложения' });
  expect(ref.current).toBe(list);
  const items = within(list).getAllByRole('listitem');
  expect(items).toHaveLength(2);
  expect(items[0]).toHaveTextContent('first.pdf');
  expect(items[1]).toHaveTextContent('second.pdf');
});
