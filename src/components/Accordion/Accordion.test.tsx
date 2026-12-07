import { createRef } from 'react';

import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { ACCORDION_APPEARANCES, ACCORDION_DIMENSIONS, ACCORDION_DIMENSION_PARAMETERS } from './constants';
import { Accordion } from './index';

describe('Accordion', () => {
  afterEach(() => {
    cleanup();
  });

  it('renders children', () => {
    render(<Accordion data-testid="accordion">Content</Accordion>);

    const component = screen.getByTestId('accordion');

    expect(component).toHaveTextContent('Content');
  });

  it('forwards div attributes to the root element', () => {
    render(<Accordion data-testid="accordion" title="Accordion" />);

    const component = screen.getByTestId('accordion');

    expect(component).toHaveAttribute('data-testid', 'accordion');
    expect(component).toHaveAttribute('title', 'Accordion');
  });

  it('forwards ref to the root element', () => {
    const ref = createRef<HTMLDivElement>();

    render(<Accordion ref={ref} data-testid="accordion" />);

    expect(ref.current).toBe(screen.getByTestId('accordion'));
  });

  it.each(ACCORDION_DIMENSIONS)('applies the %s dimension without forwarding it to the DOM', (dimension) => {
    render(
      <Accordion dimension={dimension}>
        <Accordion.Item title="Accordion" />
      </Accordion>,
    );

    expect(screen.getByRole('button')).toHaveStyle({
      minHeight: `${ACCORDION_DIMENSION_PARAMETERS[dimension].minHeight}px`,
    });
    expect(screen.getByRole('button').closest('[data-dimension]')).not.toHaveAttribute('dimension');
  });

  it.each(ACCORDION_APPEARANCES)('applies the %s appearance', (appearance) => {
    render(<Accordion appearance={appearance} data-testid="accordion" />);

    expect(screen.getByTestId('accordion')).toHaveAttribute('data-appearance', appearance);
    expect(screen.getByTestId('accordion')).not.toHaveAttribute('appearance');
  });

  it('uses the size and background of the owning wrapper in nested accordions', () => {
    render(
      <Accordion dimension="s" appearance="flat">
        <Accordion.Item title="Внешняя секция" defaultExpanded>
          <Accordion>
            <Accordion.Item title="Вложенная секция" />
          </Accordion>
        </Accordion.Item>
      </Accordion>,
    );

    const outer = screen.getByRole('button', { name: 'Внешняя секция' });
    const nested = screen.getByRole('button', { name: 'Вложенная секция' });
    expect(outer).toHaveStyle({ minHeight: '40px' });
    expect(nested).toHaveStyle({ minHeight: '48px' });
    expect(getComputedStyle(outer).backgroundColor).toContain('--admiral-color-neutral-base-opacity-subtle-rest');
    expect(getComputedStyle(nested).backgroundColor).toContain('--admiral-color-neutral-base-1-rest');
  });

  it('navigates the headers of the focused accordion when accordions are nested', () => {
    render(
      <Accordion>
        <Accordion.Item title="Первая внешняя секция" defaultExpanded>
          <Accordion>
            <Accordion.Item title="Первая вложенная секция" />
            <Accordion.Item title="Последняя вложенная секция" />
          </Accordion>
        </Accordion.Item>
        <Accordion.Item title="Недоступная внешняя секция" disabled />
        <Accordion.Item title="Последняя внешняя секция" />
      </Accordion>,
    );

    const outerFirst = screen.getByRole('button', { name: 'Первая внешняя секция' });
    const outerLast = screen.getByRole('button', { name: 'Последняя внешняя секция' });
    const nestedFirst = screen.getByRole('button', { name: 'Первая вложенная секция' });
    const nestedLast = screen.getByRole('button', { name: 'Последняя вложенная секция' });

    act(() => outerFirst.focus());
    fireEvent.keyDown(outerFirst, { key: 'ArrowDown' });
    expect(outerLast).toHaveFocus();

    act(() => nestedFirst.focus());
    fireEvent.keyDown(nestedFirst, { key: 'End' });
    expect(nestedLast).toHaveFocus();
    fireEvent.keyDown(nestedLast, { key: 'Home' });
    expect(nestedFirst).toHaveFocus();
  });

  it('allows a consumer to cancel header navigation', () => {
    render(
      <Accordion onKeyDown={(event) => event.preventDefault()}>
        <Accordion.Item title="Оплата" />
        <Accordion.Item title="Доставка" />
      </Accordion>,
    );

    const payment = screen.getByRole('button', { name: 'Оплата' });
    act(() => payment.focus());
    expect(fireEvent.keyDown(payment, { key: 'ArrowDown' })).toBe(false);
    expect(payment).toHaveFocus();
  });

  it('connects each native h3 button to its own independently expandable panel', () => {
    const itemRef = createRef<HTMLDivElement>();
    render(
      <Accordion>
        <Accordion.Item ref={itemRef} title={<strong>Оплата</strong>} data-testid="payment-item">
          Условия оплаты
        </Accordion.Item>
        <Accordion.Item title="Доставка">Условия доставки</Accordion.Item>
      </Accordion>,
    );
    const payment = screen.getByRole('button', { name: 'Оплата' });
    const shipping = screen.getByRole('button', { name: 'Доставка' });
    const item = screen.getByTestId('payment-item');
    expect(itemRef.current).toBe(item);
    expect(payment.parentElement).toBe(screen.getByRole('heading', { level: 3, name: 'Оплата' }));
    expect(payment).toHaveAttribute('type', 'button');
    expect(item).not.toHaveAttribute('title');

    const panel = document.getElementById(payment.getAttribute('aria-controls')!);
    expect(panel).toHaveAttribute('inert');
    expect(panel).toHaveAttribute('aria-labelledby', payment.id);
    expect(payment).toHaveAttribute('aria-expanded', 'false');

    fireEvent.click(payment);
    fireEvent.click(shipping);
    expect(payment).toHaveAttribute('aria-expanded', 'true');
    expect(shipping).toHaveAttribute('aria-expanded', 'true');
    expect(panel).not.toHaveAttribute('inert');
    fireEvent.click(payment);
    expect(panel).toHaveAttribute('inert');
    expect(shipping).toHaveAttribute('aria-expanded', 'true');
  });

  it('reports the requested state and waits for a controlled update', () => {
    const onExpandedChange = vi.fn();
    const view = (expanded: boolean) => (
      <Accordion>
        <Accordion.Item title="Доставка" expanded={expanded} onExpandedChange={onExpandedChange}>
          <input aria-label="Индекс" />
        </Accordion.Item>
      </Accordion>
    );
    const { rerender } = render(view(false));
    const trigger = screen.getByRole('button');

    fireEvent.click(trigger);
    expect(onExpandedChange).toHaveBeenCalledWith(true);
    expect(trigger).toHaveAttribute('aria-expanded', 'false');

    rerender(view(true));
    expect(trigger).toHaveAttribute('aria-expanded', 'true');
    fireEvent.click(trigger);
    expect(onExpandedChange.mock.calls).toEqual([[true], [false]]);
    expect(trigger).toHaveAttribute('aria-expanded', 'true');

    const field = screen.getByRole('textbox');
    fireEvent.change(field, { target: { value: '101000' } });
    act(() => field.focus());
    rerender(view(false));
    expect(trigger).toHaveFocus();
    rerender(view(true));
    expect(screen.getByRole('textbox')).toBe(field);
    expect(field).toHaveValue('101000');
  });

  it('renders the requested initial state and blocks changes while disabled', () => {
    const onExpandedChange = vi.fn();
    render(
      <Accordion>
        <Accordion.Item title="Открыто" defaultExpanded>
          Содержимое открытой секции
        </Accordion.Item>
        <Accordion.Item title="Недоступно" disabled onExpandedChange={onExpandedChange}>
          Скрытое содержимое
        </Accordion.Item>
      </Accordion>,
    );

    expect(screen.getByRole('button', { name: 'Открыто' })).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByRole('group', { name: 'Открыто' })).toBeVisible();
    const disabled = screen.getByRole('button', { name: 'Недоступно' });
    expect(disabled).toBeDisabled();
    fireEvent.click(disabled);
    expect(disabled).toHaveAttribute('aria-expanded', 'false');
    expect(onExpandedChange).not.toHaveBeenCalled();
  });

  it.each([
    [undefined, '100vh'],
    [180, '180px'],
    ['12rem', '12rem'],
  ])('applies the content height limit %s as %s', (contentMaxHeight, maxHeight) => {
    render(
      <Accordion>
        <Accordion.Item title="Доставка" defaultExpanded contentMaxHeight={contentMaxHeight}>
          Условия доставки
        </Accordion.Item>
      </Accordion>,
    );

    expect(screen.getByText('Условия доставки')).toHaveStyle({ maxHeight, overflowY: 'auto' });
  });

  it('skips the content wrapper for empty slots and renders zero', () => {
    render(
      <Accordion>
        <Accordion.Item title="Нет содержимого" defaultExpanded>
          {false}
        </Accordion.Item>
        <Accordion.Item title="Счётчик" defaultExpanded>
          {0}
        </Accordion.Item>
      </Accordion>,
    );

    expect(screen.getByRole('group', { name: 'Нет содержимого' })).toBeEmptyDOMElement();
    expect(screen.getByRole('group', { name: 'Счётчик' })).toHaveTextContent('0');
  });
});
