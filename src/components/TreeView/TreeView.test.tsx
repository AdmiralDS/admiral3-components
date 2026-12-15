import { createRef } from 'react';

import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { TreeView } from './TreeView';
import type { TreeNode } from './types';

const items = [
  {
    id: 'root',
    label: 'Документы',
    children: [
      { id: 'reports', label: 'Отчёты', children: [{ id: 'annual', label: 'Годовой отчёт' }] },
      { id: 'agreement', label: 'Договор' },
    ],
  },
  { id: 'archive', label: 'Архив' },
] as const satisfies readonly TreeNode[];

const getRow = (name: string) => screen.getByRole('treeitem', { name });

afterEach(cleanup);

describe('TreeView', () => {
  it('forwards root props and exposes accessible hierarchy for visible nodes', () => {
    const ref = createRef<HTMLDivElement>();
    render(<TreeView aria-label="Дерево" ref={ref} title="Документы" items={items} defaultExpandedIds={['root']} />);
    const tree = screen.getByRole('tree', { name: 'Дерево' });
    const root = getRow('Документы');
    const group = screen.getByRole('group');
    const leaf = within(group).getByRole('treeitem', { name: 'Договор' });

    expect(ref.current).toBe(tree);
    expect(tree).toHaveAttribute('title', 'Документы');
    expect(root).toHaveAttribute('aria-owns', group.id);
    expect(root).toHaveAttribute('aria-expanded', 'true');
    expect(leaf).toHaveAttribute('aria-level', '2');
    expect(leaf).toHaveAttribute('aria-posinset', '2');
    expect(leaf).toHaveAttribute('aria-setsize', '2');
    expect(leaf).not.toHaveAttribute('aria-expanded');
    expect(root).not.toHaveAttribute('aria-selected');
    expect(root).not.toHaveAttribute('aria-checked');
    expect(screen.queryByText('Годовой отчёт')).not.toBeInTheDocument();
  });

  it.each(['preserve', 'reset'] as const)('applies the %s policy to collapsed descendants', (collapseBehavior) => {
    const onExpandedChange = vi.fn();
    render(
      <TreeView
        aria-label="Дерево"
        items={items}
        defaultExpandedIds={['root', 'reports']}
        collapseBehavior={collapseBehavior}
        onExpandedChange={onExpandedChange}
      />,
    );
    const root = getRow('Документы');
    fireEvent.keyDown(root, { key: 'Enter' });
    expect(screen.queryByText('Годовой отчёт')).not.toBeInTheDocument();
    expect(onExpandedChange).toHaveBeenLastCalledWith(collapseBehavior === 'preserve' ? ['reports'] : []);
    fireEvent.keyDown(root, { key: 'Enter' });
    if (collapseBehavior === 'preserve') expect(getRow('Годовой отчёт')).toBeInTheDocument();
    else expect(screen.queryByText('Годовой отчёт')).not.toBeInTheDocument();
  });

  it('requests changes without modifying controlled values or reacting to clicks on row text', () => {
    const onExpandedChange = vi.fn();
    const props = { 'aria-label': 'Дерево', items, onExpandedChange };
    const { rerender } = render(<TreeView {...props} expandedIds={[]} />);
    const root = getRow('Документы');
    fireEvent.click(within(root).getByText('Документы'));
    expect(root).toHaveFocus();
    expect(fireEvent.keyDown(root, { key: ' ' })).toBe(true);
    expect(onExpandedChange).not.toHaveBeenCalled();

    const chevron = within(root).getByRole('button', { name: 'Раскрыть: Документы' });
    expect(chevron).toHaveAttribute('tabindex', '-1');
    fireEvent.click(chevron);
    expect(onExpandedChange).toHaveBeenCalledExactlyOnceWith(['root']);
    expect(root).toHaveAttribute('aria-expanded', 'false');
    rerender(<TreeView {...props} expandedIds={['root']} />);
    expect(getRow('Договор')).toBeInTheDocument();
    expect(within(root).getByRole('button', { name: 'Свернуть: Документы' })).toHaveAttribute('aria-expanded', 'true');
  });

  it('isolates uncontrolled expansion from consumer mutations', () => {
    const defaultExpandedIds = ['root'];
    const onExpandedChange = vi.fn((ids: string[]) => ids.splice(0));
    const props = { 'aria-label': 'Дерево', items, defaultExpandedIds, onExpandedChange };
    const { rerender } = render(<TreeView {...props} />);

    defaultExpandedIds.length = 0;
    rerender(<TreeView {...props} />);
    fireEvent.keyDown(getRow('Отчёты'), { key: 'Enter' });
    expect(onExpandedChange).toHaveBeenCalledOnce();
    expect(getRow('Годовой отчёт')).toBeInTheDocument();
  });

  it('honors the native hidden attribute with the default layout', () => {
    const ref = createRef<HTMLDivElement>();
    const { rerender } = render(<TreeView ref={ref} aria-label="Дерево" items={items} hidden />);
    expect(ref.current).toHaveStyle({ display: 'none' });
    rerender(<TreeView ref={ref} aria-label="Дерево" items={items} />);
    expect(screen.getByRole('tree', { name: 'Дерево' })).toHaveStyle({ display: 'grid' });
  });

  it('lets the consumer cancel a chevron click without moving focus or expanding the branch', () => {
    const onExpandedChange = vi.fn();
    render(
      <>
        <button type="button">До дерева</button>
        <TreeView
          aria-label="Дерево"
          items={items}
          onClickCapture={(event) => event.preventDefault()}
          onExpandedChange={onExpandedChange}
        />
      </>,
    );

    const outside = screen.getByRole('button', { name: 'До дерева' });
    const row = getRow('Документы');
    act(() => outside.focus());
    fireEvent.click(within(row).getByRole('button', { name: 'Раскрыть: Документы' }));

    expect(outside).toHaveFocus();
    expect(row).toHaveAttribute('aria-expanded', 'false');
    expect(onExpandedChange).not.toHaveBeenCalled();
  });

  it('lets the consumer cancel Enter and arrow expansion before changing state', () => {
    const onExpandedChange = vi.fn();
    render(
      <TreeView
        aria-label="Дерево"
        items={items}
        onKeyDown={(event) => event.preventDefault()}
        onExpandedChange={onExpandedChange}
      />,
    );
    const root = getRow('Документы');
    fireEvent.keyDown(root, { key: 'Enter' });
    fireEvent.keyDown(root, { key: 'ArrowRight' });
    expect(onExpandedChange).not.toHaveBeenCalled();
    expect(root).toHaveAttribute('aria-expanded', 'false');
  });

  it('exposes an accessible focus fallback after the last row is removed', () => {
    const { rerender } = render(<TreeView aria-label="Дерево" items={items} />);
    act(() => getRow('Документы').focus());
    rerender(<TreeView aria-label="Дерево" items={[]} />);

    expect(screen.queryByRole('tree')).not.toBeInTheDocument();
    expect(screen.getByRole('group', { name: 'Дерево' })).toHaveFocus();
    rerender(<TreeView aria-label="Дерево" items={items} />);
    expect(getRow('Документы')).toHaveFocus();
  });

  it.each([
    [12, '12px'],
    [0, '0px'],
    [6, '4px'],
    [8.5, '4px'],
    [8, '8px'],
    [-4, '4px'],
    [Infinity, '4px'],
    ['12px' as unknown as number, '4px'],
  ] as const)('applies a validated gap (%s → %s)', (gap, expected) => {
    render(<TreeView aria-label="Дерево" items={items} gap={gap} />);
    const tree = screen.getByRole('tree', { name: 'Дерево' });
    expect(tree).toHaveStyle({ rowGap: expected });
    expect(tree).not.toHaveAttribute('gap');
  });

  it('renders duplicate IDs once and stops indexing a repeated ancestor', () => {
    const children: TreeNode[] = [];
    const parent = { id: 'parent', label: 'Родитель', children };
    children.push(parent, { id: 'child', label: 'Потомок' });
    render(
      <TreeView
        aria-label="Дерево"
        items={[parent, { id: 'child', label: 'Дубликат' }]}
        defaultExpandedIds={['parent']}
      />,
    );
    expect(screen.getAllByRole('treeitem')).toHaveLength(2);
    expect(screen.queryByText('Дубликат')).not.toBeInTheDocument();
  });
});
