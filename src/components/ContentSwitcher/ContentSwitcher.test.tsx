import { createRef } from 'react';
import type { MouseEvent } from 'react';

import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import {
  CONTENT_SWITCHER_APPEARANCES,
  CONTENT_SWITCHER_DIMENSIONS,
  CONTENT_SWITCHER_DIMENSION_PARAMETERS,
} from './constants';
import { ContentSwitcher } from './ContentSwitcher';
import { withTooltip } from '../Tooltip';

const ItemWithTooltip = withTooltip(ContentSwitcher.Item);

describe('ContentSwitcher', () => {
  afterEach(() => {
    cleanup();
  });

  it('renders children', () => {
    render(<ContentSwitcher data-testid="content-switcher">Content</ContentSwitcher>);

    const component = screen.getByTestId('content-switcher');

    expect(component).toHaveTextContent('Content');
  });

  it('forwards div attributes to the root element', () => {
    render(<ContentSwitcher data-testid="content-switcher" title="ContentSwitcher" />);

    const component = screen.getByTestId('content-switcher');

    expect(component).toHaveAttribute('data-testid', 'content-switcher');
    expect(component).toHaveAttribute('title', 'ContentSwitcher');
  });

  it('forwards ref to the root element', () => {
    const ref = createRef<HTMLDivElement>();

    render(<ContentSwitcher ref={ref} data-testid="content-switcher" />);

    expect(ref.current).toBe(screen.getByTestId('content-switcher'));
  });

  it.each([undefined, 'missing', 'disabled'])('falls back to the first available item for defaultValue=%s', (value) => {
    const onChange = vi.fn();
    render(
      <ContentSwitcher aria-label="Views" defaultValue={value} onChange={onChange}>
        <ContentSwitcher.Item value="disabled" disabled>
          Disabled
        </ContentSwitcher.Item>
        <ContentSwitcher.Item value="first">First</ContentSwitcher.Item>
        <ContentSwitcher.Item value="second">Second</ContentSwitcher.Item>
      </ContentSwitcher>,
    );

    const group = within(screen.getByRole('radiogroup', { name: 'Views' }));
    expect(group.getByRole('radio', { checked: true })).toHaveTextContent('First');
    expect(group.getByRole('radio', { name: 'First' })).toHaveAttribute('tabindex', '0');
    expect(group.getByRole('radio', { name: 'Disabled' })).toHaveAttribute('tabindex', '-1');
    expect(group.getByRole('radio', { name: 'Second' })).toHaveAttribute('tabindex', '-1');
    expect(onChange).not.toHaveBeenCalled();
  });

  it('updates the uncontrolled selection and calls onChange once per change', () => {
    const onChange = vi.fn();
    render(
      <ContentSwitcher defaultValue="second" onChange={onChange}>
        <ContentSwitcher.Item value="first">First</ContentSwitcher.Item>
        <ContentSwitcher.Item value="second">Second</ContentSwitcher.Item>
        <ContentSwitcher.Item value="disabled" disabled>
          Disabled
        </ContentSwitcher.Item>
      </ContentSwitcher>,
    );

    expect(screen.getByRole('radio', { checked: true })).toHaveTextContent('Second');
    const disabled = screen.getByRole('radio', { name: 'Disabled' });
    expect(disabled).toBeDisabled();
    fireEvent.click(disabled);
    expect(screen.getByRole('radio', { checked: true })).toHaveTextContent('Second');

    const first = screen.getByRole('radio', { name: 'First' });
    fireEvent.click(first);
    fireEvent.click(first);

    expect(first).toHaveAttribute('aria-checked', 'true');
    expect(onChange).toHaveBeenCalledExactlyOnceWith('first');
  });

  it('keeps the controlled selection until the value prop changes', () => {
    const onChange = vi.fn();
    const items = (
      <>
        <ContentSwitcher.Item value="first">First</ContentSwitcher.Item>
        <ContentSwitcher.Item value="second">Second</ContentSwitcher.Item>
      </>
    );
    const { rerender } = render(
      <ContentSwitcher value="first" onChange={onChange}>
        {items}
      </ContentSwitcher>,
    );

    fireEvent.click(screen.getByRole('radio', { name: 'Second' }));
    expect(onChange).toHaveBeenCalledExactlyOnceWith('second');
    expect(screen.getByRole('radio', { checked: true })).toHaveTextContent('First');

    rerender(
      <ContentSwitcher value="second" onChange={onChange}>
        {items}
      </ContentSwitcher>,
    );

    expect(screen.getByRole('radio', { checked: true })).toHaveTextContent('Second');
    expect(onChange).toHaveBeenCalledExactlyOnceWith('second');
  });

  it.each(['missing', 'disabled'])('keeps the group unselected for controlled value=%s', (value) => {
    render(
      <ContentSwitcher value={value}>
        <ContentSwitcher.Item value="first">First</ContentSwitcher.Item>
        <ContentSwitcher.Item value="disabled" disabled>
          Disabled
        </ContentSwitcher.Item>
      </ContentSwitcher>,
    );

    expect(screen.queryByRole('radio', { checked: true })).not.toBeInTheDocument();
    expect(screen.getByRole('radio', { name: 'First' })).toHaveAttribute('tabindex', '0');
  });

  it('updates the uncontrolled selection as items are disabled or removed', () => {
    const onChange = vi.fn();
    const { rerender } = render(
      <ContentSwitcher defaultValue="second" onChange={onChange}>
        <ContentSwitcher.Item key="first" value="first">
          First
        </ContentSwitcher.Item>
        <ContentSwitcher.Item key="second" value="second">
          Second
        </ContentSwitcher.Item>
      </ContentSwitcher>,
    );

    expect(screen.getByRole('radio', { checked: true })).toHaveTextContent('Second');

    rerender(
      <ContentSwitcher onChange={onChange}>
        <ContentSwitcher.Item key="first" value="first">
          First
        </ContentSwitcher.Item>
        <ContentSwitcher.Item key="second" value="second" disabled>
          Second
        </ContentSwitcher.Item>
      </ContentSwitcher>,
    );
    expect(screen.getByRole('radio', { checked: true })).toHaveTextContent('First');

    rerender(
      <ContentSwitcher onChange={onChange}>
        <ContentSwitcher.Item key="second" value="second" disabled>
          Second
        </ContentSwitcher.Item>
      </ContentSwitcher>,
    );

    expect(screen.queryByRole('radio', { checked: true })).not.toBeInTheDocument();
    expect(screen.getByRole('radio')).toHaveAttribute('tabindex', '-1');
    expect(onChange).not.toHaveBeenCalled();
  });

  it('respects an item click handler that prevents selection', () => {
    const onChange = vi.fn();
    const onClick = vi.fn((event: MouseEvent<HTMLButtonElement>) => event.preventDefault());
    render(
      <ContentSwitcher onChange={onChange}>
        <ContentSwitcher.Item value="first">First</ContentSwitcher.Item>
        <ContentSwitcher.Item value="second" onClick={onClick}>
          Second
        </ContentSwitcher.Item>
      </ContentSwitcher>,
    );

    fireEvent.click(screen.getByRole('radio', { name: 'Second' }));

    expect(onClick).toHaveBeenCalledOnce();
    expect(onChange).not.toHaveBeenCalled();
    expect(screen.getByRole('radio', { checked: true })).toHaveTextContent('First');
  });

  it('selects an item wrapped in withTooltip', () => {
    const onChange = vi.fn();
    render(
      <ContentSwitcher onChange={onChange}>
        <ContentSwitcher.Item value="first">First</ContentSwitcher.Item>
        <ItemWithTooltip value="second" renderContent={() => 'Second view'}>
          Second
        </ItemWithTooltip>
      </ContentSwitcher>,
    );

    fireEvent.click(screen.getByRole('radio', { name: 'Second' }));

    expect(screen.getByRole('radio', { checked: true })).toHaveTextContent('Second');
    expect(onChange).toHaveBeenCalledExactlyOnceWith('second');
  });

  it('rejects duplicate values, including disabled items', () => {
    expect(() =>
      render(
        <ContentSwitcher>
          <ContentSwitcher.Item value="same">First</ContentSwitcher.Item>
          <ContentSwitcher.Item value="same" disabled>
            Second
          </ContentSwitcher.Item>
        </ContentSwitcher>,
      ),
    ).toThrow('ContentSwitcher.Item value "same" must be unique in its group');
  });

  it('forwards the item ref and renders a decorative icon and zero badge', () => {
    const ref = createRef<HTMLButtonElement>();
    render(
      <ContentSwitcher>
        <ContentSwitcher.Item
          ref={ref}
          value="list"
          aria-label="List"
          icon={<svg role="img" aria-label="List icon" />}
          badge={0}
        />
      </ContentSwitcher>,
    );

    const item = screen.getByRole('radio', { name: 'List' });
    expect(ref.current).toBe(item);
    expect(item).toHaveAttribute('type', 'button');
    expect(within(item).getByText('0')).toBeVisible();
    expect(within(item).getByRole('img', { hidden: true })).toBeInTheDocument();
    expect(within(item).queryByRole('img')).not.toBeInTheDocument();
  });

  it.each(CONTENT_SWITCHER_APPEARANCES)('applies outlined only for supported appearances (%s)', (appearance) => {
    render(<ContentSwitcher appearance={appearance} outlined adaptive />);

    const group = screen.getByRole('radiogroup');
    expect(group).toHaveAttribute('data-appearance', appearance);
    expect(group.hasAttribute('data-outlined')).toBe(appearance === 'ghost' || appearance === 'ghostContrast');
    expect(group).not.toHaveAttribute('adaptive');
  });

  it.each(CONTENT_SWITCHER_DIMENSIONS)('applies the %s dimension without forwarding it to the DOM', (dimension) => {
    render(<ContentSwitcher data-testid="content-switcher" dimension={dimension} />);

    const component = screen.getByTestId('content-switcher');

    expect(component).toHaveStyle({
      minHeight: `${CONTENT_SWITCHER_DIMENSION_PARAMETERS[dimension].minHeight}px`,
    });
    expect(component).not.toHaveAttribute('dimension');
  });
});
