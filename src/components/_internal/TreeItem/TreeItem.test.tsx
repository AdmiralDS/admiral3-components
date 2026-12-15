import { createRef } from 'react';

import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { createPortal } from 'react-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { TreeItem } from './TreeItem';

const rowProps = { id: 'node', label: 'Узел', level: 2, positionInSet: 2, setSize: 3, tabIndex: 0 } as const;

afterEach(cleanup);

describe('TreeItem', () => {
  it('exposes row metadata and preserves the accessible label for custom content', () => {
    const ref = createRef<HTMLDivElement>();
    const labelRef = createRef<HTMLSpanElement>();
    render(
      <div role="tree" aria-label="Дерево">
        <TreeItem
          {...rowProps}
          ref={ref}
          labelContent={<strong>Короткая подпись</strong>}
          labelProps={{ ref: labelRef, className: 'custom-label' }}
        />
      </div>,
    );

    const row = screen.getByRole('treeitem', { name: rowProps.label });
    expect(ref.current).toBe(row);
    expect(row).toHaveAttribute('aria-level', '2');
    expect(row).toHaveAttribute('aria-posinset', '2');
    expect(row).toHaveAttribute('aria-setsize', '3');
    expect(row).toHaveAttribute('tabindex', '0');
    expect(row).not.toHaveAttribute('aria-expanded');
    expect(row).not.toHaveAttribute('aria-selected');
    expect(row).not.toHaveAttribute('aria-checked');
    expect(within(row).getByText('Короткая подпись').parentElement).toHaveAttribute('inert');
    expect(labelRef.current).toHaveClass('custom-label');
    expect(labelRef.current).toContainElement(within(row).getByText('Короткая подпись'));
  });

  it('expands selectable branches with Enter or the chevron and leaves Space alone', () => {
    const select = vi.fn();
    const toggle = vi.fn();
    const onKeyDown = vi.fn();
    render(
      <div role="tree" aria-label="Дерево" onKeyDown={onKeyDown}>
        <TreeItem
          {...rowProps}
          selection={{ selected: false, onSelect: select }}
          expansion={{ expanded: false, childGroupId: 'children', onExpandedChange: toggle }}
        />
      </div>,
    );

    const row = screen.getByRole('treeitem');
    expect(row).toHaveAttribute('aria-selected', 'false');
    expect(fireEvent.keyDown(row, { key: ' ' })).toBe(true);
    expect(select).not.toHaveBeenCalled();
    expect(fireEvent.keyDown(row, { key: 'Enter' })).toBe(false);
    fireEvent.keyDown(row, { key: 'Enter', repeat: true });
    fireEvent.keyDown(row, { key: 'Enter', ctrlKey: true });
    fireEvent.click(row);
    expect(select).toHaveBeenCalledExactlyOnceWith(rowProps.id);
    expect(toggle).toHaveBeenCalledExactlyOnceWith(true);

    const chevron = within(row).getByRole('button', { hidden: true });
    expect(chevron).toHaveAttribute('tabindex', '-1');
    fireEvent.click(chevron);
    expect(toggle.mock.calls).toEqual([[true], [true]]);
    expect(select).toHaveBeenCalledTimes(1);
    expect(row).toHaveFocus();
    expect(row).toHaveAttribute('aria-expanded', 'false');

    expect(fireEvent.keyDown(row, { key: 'ArrowDown' })).toBe(true);
    expect(onKeyDown).toHaveBeenLastCalledWith(expect.objectContaining({ key: 'ArrowDown' }));
  });

  it('exposes a mixed state with no separate checkbox control', () => {
    const check = vi.fn();
    render(
      <div role="tree" aria-label="Дерево" aria-multiselectable="true">
        <TreeItem
          {...rowProps}
          checkbox={{ checked: 'mixed', highlighted: true, onCheck: check }}
          expansion={{ expanded: false, childGroupId: 'children', onExpandedChange: vi.fn() }}
          icon={<span data-testid="node-icon" />}
        />
      </div>,
    );

    const row = screen.getByRole('treeitem');
    expect(row).toHaveAttribute('aria-checked', 'mixed');
    expect(row).toHaveAttribute('aria-expanded', 'false');
    expect(within(row).getByRole('button', { hidden: true })).toHaveAttribute('tabindex', '-1');
    expect(within(row).getByTestId('node-icon').parentElement).toHaveAttribute('inert');
    expect(within(row).getByText(rowProps.label)).toBeInTheDocument();
    expect(row).toHaveAttribute('data-highlighted');
    expect(row).not.toHaveAttribute('aria-selected');
    expect(within(row).queryByRole('checkbox', { hidden: true })).not.toBeInTheDocument();
    expect(fireEvent.keyDown(row, { key: ' ' })).toBe(false);
    fireEvent.keyDown(row, { key: ' ', repeat: true });
    expect(check).toHaveBeenCalledExactlyOnceWith(rowProps.id);
  });

  it('blocks the primary action and keeps disclosure available', () => {
    const check = vi.fn();
    const toggle = vi.fn();
    const checkbox = { checked: true, onCheck: check, disabledReason: 'Выбор недоступен' } as const;
    const { rerender } = render(
      <div role="tree" aria-label="Дерево" aria-multiselectable="true">
        <TreeItem
          {...rowProps}
          aria-describedby="hint"
          checkbox={checkbox}
          expansion={{ expanded: false, childGroupId: 'children', onExpandedChange: toggle }}
        />
        <span id="hint" hidden>
          Дополнительная подсказка
        </span>
      </div>,
    );

    const row = screen.getByRole('treeitem');
    expect(row).toHaveAccessibleDescription(`${checkbox.disabledReason} Дополнительная подсказка`);
    expect(row).not.toHaveAttribute('aria-disabled');
    expect(row).toHaveAttribute('tabindex', '0');
    expect(fireEvent.keyDown(row, { key: ' ' })).toBe(true);
    fireEvent.click(row);
    fireEvent.keyDown(row, { key: 'Enter' });
    expect(check).not.toHaveBeenCalled();
    expect(toggle).toHaveBeenCalledExactlyOnceWith(true);

    rerender(
      <div role="tree" aria-label="Дерево" aria-multiselectable="true">
        <TreeItem {...rowProps} checkbox={checkbox} />
      </div>,
    );
    expect(row).toHaveAttribute('aria-disabled', 'true');
    expect(row).toHaveAttribute('tabindex', '-1');
    expect(fireEvent.pointerDown(within(row).getByText(rowProps.label))).toBe(false);
    expect(fireEvent.mouseDown(row)).toBe(false);
  });

  it('owns its child group only while the branch is expanded', () => {
    const renderBranch = (expanded: boolean) => (
      <div role="tree" aria-label="Дерево">
        <TreeItem {...rowProps} expansion={{ expanded, childGroupId: 'children', onExpandedChange: vi.fn() }} />
        {expanded && (
          <div id="children" role="group">
            <TreeItem {...rowProps} id="child" label="Потомок" level={3} positionInSet={1} setSize={1} tabIndex={-1} />
          </div>
        )}
      </div>
    );
    const { rerender } = render(renderBranch(true));
    const row = screen.getByRole('treeitem', { name: rowProps.label });
    const group = screen.getByRole('group');
    expect(row).toHaveAttribute('aria-owns', group.id);
    expect(within(group).getByRole('treeitem', { name: 'Потомок' })).toBeInTheDocument();

    rerender(renderBranch(false));
    expect(row).toHaveAttribute('aria-expanded', 'false');
    expect(row).not.toHaveAttribute('aria-owns');
    expect(screen.queryByRole('group')).not.toBeInTheDocument();
  });

  it('ignores clicks from a portal rendered by a decorative slot', () => {
    const select = vi.fn();
    render(
      <div role="tree" aria-label="Дерево">
        <TreeItem
          {...rowProps}
          selection={{ selected: false, onSelect: select }}
          labelContent={createPortal(<button type="button">Действие вне строки</button>, document.body)}
        />
      </div>,
    );

    fireEvent.click(screen.getByRole('button', { name: 'Действие вне строки' }));
    expect(select).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole('treeitem'));
    expect(select).toHaveBeenCalledExactlyOnceWith(rowProps.id);
  });
});
