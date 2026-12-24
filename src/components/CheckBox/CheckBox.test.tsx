import { createRef } from 'react';

import { buildTheme } from '@admiral-ds/admiral3-tokens';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { ThemeProvider } from 'styled-components';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { CheckBox } from './CheckBox';
import { CheckBoxGroup } from './CheckBoxGroup';
import { CHECK_BOX_DIMENSIONS } from './constants';

describe('CheckBox', () => {
  afterEach(() => {
    cleanup();
  });

  it('renders a native checkbox with a label', () => {
    render(<CheckBox>Согласен</CheckBox>);

    const input = screen.getByRole('checkbox', { name: 'Согласен' });

    expect(input).toHaveAttribute('type', 'checkbox');
    expect(input).not.toHaveAttribute('data-read-only');
  });

  it('uses m as the default dimension and supports every dimension', () => {
    const { rerender } = render(<CheckBox>CheckBox</CheckBox>);
    const root = screen.getByText('CheckBox').closest('label');

    expect(root).toHaveAttribute('data-dimension', 'm');

    CHECK_BOX_DIMENSIONS.forEach((dimension) => {
      rerender(<CheckBox dimension={dimension}>CheckBox</CheckBox>);
      expect(root).toHaveAttribute('data-dimension', dimension);
    });
  });

  it('uses the small radius group from the current theme', () => {
    render(
      <ThemeProvider theme={buildTheme('light', { cornerRadius: '2' })}>
        <CheckBox>CheckBox</CheckBox>
      </ThemeProvider>,
    );

    expect(screen.getByRole('checkbox').nextElementSibling).toHaveStyle({
      borderRadius: 'var(--admiral-radius-small, 2px)',
    });
  });

  it('renders additional text under the label', () => {
    render(<CheckBox extraText="Дополнительный текст">CheckBox</CheckBox>);

    const input = screen.getByRole('checkbox', { name: /CheckBox.*Дополнительный текст/ });

    expect(input).not.toHaveAttribute('aria-labelledby');
    expect(input).not.toHaveAttribute('aria-describedby');
  });

  it('renders non-null ReactNode labels and hints', () => {
    const { rerender } = render(<CheckBox>{0}</CheckBox>);

    expect(screen.getByRole('checkbox', { name: '0' })).toBeInTheDocument();

    rerender(<CheckBox extraText={0}>CheckBox</CheckBox>);
    expect(screen.getByRole('checkbox', { name: /CheckBox.*0/ })).toBeInTheDocument();
  });

  it('keeps the component height without rendering a label when children are omitted', () => {
    render(<CheckBox aria-label="Option" />);

    const input = screen.getByRole('checkbox', { name: 'Option' });
    const root = input.parentElement;

    expect(root).not.toBeNull();
    expect(root?.querySelector('div')).not.toBeInTheDocument();
    expect(input.nextElementSibling).toHaveStyle({ width: '20px', height: '20px', marginBlock: '2px' });
    expect(input).toHaveStyle({ width: '100%', height: '100%' });
  });

  it('forwards input attributes and ref', () => {
    const ref = createRef<HTMLInputElement>();
    render(<CheckBox ref={ref} name="option" value="yes" aria-label="Option" />);

    expect(ref.current).toBe(screen.getByRole('checkbox', { name: 'Option' }));
    expect(ref.current).toHaveAttribute('name', 'option');
    expect(ref.current).toHaveAttribute('value', 'yes');
  });

  it('applies className and style to the root element', () => {
    render(<CheckBox className="custom-checkbox" style={{ marginTop: 8 }} aria-label="Option" />);

    const input = screen.getByRole('checkbox', { name: 'Option' });
    const root = input.parentElement;

    expect(root).toHaveClass('custom-checkbox');
    expect(root).toHaveStyle({ marginTop: '8px' });
    expect(input).not.toHaveClass('custom-checkbox');
    expect(input).not.toHaveAttribute('style');
  });

  it('does not derive dimension from an arbitrary fieldset', () => {
    render(
      <fieldset data-dimension="xs">
        <CheckBox>Option</CheckBox>
      </fieldset>,
    );

    const input = screen.getByRole('checkbox', { name: 'Option' });
    const control = input.nextElementSibling;

    expect(input.parentElement).toHaveStyle({ gap: '10px' });
    expect(control).toHaveStyle({ width: '20px', height: '20px', marginBlock: '2px' });
  });

  it('supports checked and indeterminate states', () => {
    const { container, rerender } = render(<CheckBox checked readOnly aria-label="Option" />);
    const input = screen.getByRole('checkbox', { name: 'Option' });

    expect(input).toBeChecked();
    expect(container.querySelector('[data-icon="success"]')).toBeInTheDocument();

    rerender(<CheckBox indeterminate aria-label="Option" />);
    expect(input).toHaveProperty('indeterminate', true);
    expect(input).toHaveAttribute('aria-checked', 'mixed');
    expect(container.querySelector('[data-icon="minus"]')).toBeInTheDocument();
  });

  it('keeps the native indeterminate state while the prop remains true', () => {
    const { rerender } = render(<CheckBox indeterminate aria-label="Option" />);
    const input = screen.getByRole('checkbox', { name: 'Option' });

    fireEvent.click(input);
    expect(input).toHaveProperty('indeterminate', true);

    rerender(<CheckBox indeterminate aria-label="Option" />);
    expect(input).toHaveProperty('indeterminate', true);
  });

  it('does not reference additional text when the label is omitted', () => {
    render(<CheckBox extraText="Дополнительный текст" aria-label="Option" />);

    const input = screen.getByRole('checkbox', { name: 'Option' });

    expect(input).not.toHaveAttribute('aria-describedby');
    expect(screen.queryByText('Дополнительный текст')).not.toBeInTheDocument();
  });

  it('supports the disabled presentation', () => {
    render(
      <CheckBox extraText="Дополнительный текст" disabled>
        Option
      </CheckBox>,
    );

    const input = screen.getByRole('checkbox', { name: /Option.*Дополнительный текст/ });
    const root = input.parentElement;

    expect(input).toBeDisabled();
    expect(root).toHaveStyle({ cursor: 'not-allowed' });
    expect(screen.getByText('Option').parentElement).toHaveStyle({
      color: 'var(--admiral-color-neutral-text-disable-rest, rgba(0, 0, 0, 0.26))',
    });
    expect(screen.getByText('Дополнительный текст')).toHaveStyle({
      color: 'var(--admiral-color-neutral-text-disable-rest, rgba(0, 0, 0, 0.26))',
    });
  });

  it('prevents changing a readOnly checkbox', () => {
    const onChange = vi.fn();
    const onClick = vi.fn();
    const onKeyDown = vi.fn();
    render(<CheckBox readOnly onChange={onChange} onClick={onClick} onKeyDown={onKeyDown} aria-label="Option" />);
    const input = screen.getByRole('checkbox', { name: 'Option' });

    fireEvent.click(input);
    fireEvent.keyDown(input, { key: ' ' });

    expect(input).not.toBeChecked();
    expect(input).toHaveAttribute('aria-readonly', 'true');
    expect(input).toHaveAttribute('data-read-only', '');
    expect(onChange).not.toHaveBeenCalled();
    expect(onClick.mock.calls[0][0].isDefaultPrevented()).toBe(true);
    expect(onKeyDown.mock.calls[0][0].isDefaultPrevented()).toBe(false);

    input.focus();
    expect(input).toHaveFocus();
  });

  it('includes a checked readOnly checkbox in form data', () => {
    const { container } = render(
      <form>
        <CheckBox name="option" value="yes" defaultChecked readOnly aria-label="Option" />
        <CheckBox name="disabled-option" value="no" defaultChecked disabled aria-label="Disabled option" />
      </form>,
    );
    const form = container.querySelector('form');

    expect(form).not.toBeNull();
    expect(Object.fromEntries(new FormData(form!))).toEqual({ option: 'yes' });
  });

  it('marks error state as invalid', () => {
    render(<CheckBox error aria-label="Option" />);

    expect(screen.getByRole('checkbox', { name: 'Option' })).toHaveAttribute('aria-invalid', 'true');
  });
});

describe('CheckBoxGroup', () => {
  afterEach(cleanup);

  it('renders a FieldSet and passes common props to checkboxes except required and name', () => {
    render(
      <CheckBoxGroup name="subscriptions" legend="Subscriptions" dimension="s" required error>
        <CheckBox value="news" required>
          News
        </CheckBox>
        <CheckBox value="offers">Offers</CheckBox>
      </CheckBoxGroup>,
    );

    const group = screen.getByRole('group', { name: 'Subscriptions' });
    const news = screen.getByRole('checkbox', { name: 'News' });
    const offers = screen.getByRole('checkbox', { name: 'Offers' });

    expect(group).toHaveAttribute('data-dimension', 's');
    expect(group).toHaveAttribute('data-required', '');
    expect(group).toHaveAttribute('aria-invalid', 'true');
    expect(news).not.toHaveAttribute('name');
    expect(offers).not.toHaveAttribute('name');
    expect(news).toBeRequired();
    expect(offers).not.toBeRequired();
  });

  it('supports uncontrolled array value', () => {
    const onChange = vi.fn();
    render(
      <CheckBoxGroup name="subscriptions" defaultValue={['news']} onChange={onChange}>
        <CheckBox value="news">News</CheckBox>
        <CheckBox value="offers">Offers</CheckBox>
      </CheckBoxGroup>,
    );

    const news = screen.getByRole('checkbox', { name: 'News' });
    const offers = screen.getByRole('checkbox', { name: 'Offers' });
    expect(news).toBeChecked();

    fireEvent.click(offers);
    expect(offers).toBeChecked();
    expect(onChange).toHaveBeenLastCalledWith(['news', 'offers']);

    fireEvent.click(news);
    expect(news).not.toBeChecked();
    expect(onChange).toHaveBeenLastCalledWith(['offers']);
  });

  it('supports controlled array value', () => {
    const onChange = vi.fn();
    const { rerender } = render(
      <CheckBoxGroup name="subscriptions" value={['news']} onChange={onChange}>
        <CheckBox value="news">News</CheckBox>
        <CheckBox value="offers">Offers</CheckBox>
      </CheckBoxGroup>,
    );

    fireEvent.click(screen.getByRole('checkbox', { name: 'Offers' }));
    expect(onChange).toHaveBeenCalledWith(['news', 'offers']);
    expect(screen.getByRole('checkbox', { name: 'Offers' })).not.toBeChecked();

    rerender(
      <CheckBoxGroup name="subscriptions" value={['news', 'offers']} onChange={onChange}>
        <CheckBox value="news">News</CheckBox>
        <CheckBox value="offers">Offers</CheckBox>
      </CheckBoxGroup>,
    );
    expect(screen.getByRole('checkbox', { name: 'Offers' })).toBeChecked();
  });

  it('gives group state and props priority over checkbox props', () => {
    render(
      <CheckBoxGroup name="group-name" defaultValue={['news']} dimension="s">
        <CheckBox name="checkbox-name" value="news" checked={false} dimension="xs">
          News
        </CheckBox>
        <CheckBox value="offers" defaultChecked>
          Offers
        </CheckBox>
      </CheckBoxGroup>,
    );

    const news = screen.getByRole('checkbox', { name: 'News' });
    const offers = screen.getByRole('checkbox', { name: 'Offers' });
    expect(news).toBeChecked();
    expect(offers).not.toBeChecked();
    expect(news).toHaveAttribute('name', 'checkbox-name');
    expect(news.closest('label')).toHaveAttribute('data-dimension', 's');
  });

  it('calls both checkbox and group change handlers', () => {
    const onCheckBoxChange = vi.fn();
    const onGroupChange = vi.fn();
    render(
      <CheckBoxGroup name="subscriptions" onChange={onGroupChange}>
        <CheckBox value="news" onChange={onCheckBoxChange}>
          News
        </CheckBox>
      </CheckBoxGroup>,
    );

    fireEvent.click(screen.getByRole('checkbox', { name: 'News' }));
    expect(onCheckBoxChange).toHaveBeenCalledOnce();
    expect(onGroupChange).toHaveBeenCalledWith(['news']);
  });

  it('restores the initial uncontrolled value when the form is reset and honors a cancelled reset', async () => {
    render(
      <form aria-label="Form">
        <CheckBoxGroup defaultValue={['news']}>
          <CheckBox value="news">News</CheckBox>
          <CheckBox value="offers">Offers</CheckBox>
        </CheckBoxGroup>
      </form>,
    );

    fireEvent.click(screen.getByRole('checkbox', { name: 'Offers' }));
    fireEvent.click(screen.getByRole('checkbox', { name: 'News' }));
    expect(screen.getByRole('checkbox', { name: 'Offers' })).toBeChecked();
    expect(screen.getByRole('checkbox', { name: 'News' })).not.toBeChecked();

    const form = screen.getByRole('form', { name: 'Form' }) as HTMLFormElement;
    form.addEventListener('reset', (event) => event.preventDefault(), { once: true });
    form.reset();
    await new Promise((resolve) => setTimeout(resolve, 0));
    expect(screen.getByRole('checkbox', { name: 'Offers' })).toBeChecked();

    form.reset();
    await waitFor(() => expect(screen.getByRole('checkbox', { name: 'News' })).toBeChecked());
    expect(screen.getByRole('checkbox', { name: 'Offers' })).not.toBeChecked();
  });

  it('does not change a controlled value when the form is reset', () => {
    render(
      <form aria-label="Form">
        <CheckBoxGroup value={['offers']}>
          <CheckBox value="news">News</CheckBox>
          <CheckBox value="offers">Offers</CheckBox>
        </CheckBoxGroup>
      </form>,
    );

    fireEvent.reset(screen.getByRole('form', { name: 'Form' }));

    expect(screen.getByRole('checkbox', { name: 'News' })).not.toBeChecked();
    expect(screen.getByRole('checkbox', { name: 'Offers' })).toBeChecked();
  });

  it('applies readOnly state without disabling focus', () => {
    const onChange = vi.fn();
    render(
      <CheckBoxGroup name="subscriptions" defaultValue={['news']} readOnly onChange={onChange}>
        <CheckBox value="news">News</CheckBox>
        <CheckBox value="offers">Offers</CheckBox>
      </CheckBoxGroup>,
    );

    const offers = screen.getByRole('checkbox', { name: 'Offers' });
    expect(offers).not.toBeChecked();
    fireEvent.click(offers);
    expect(offers).not.toBeDisabled();
    expect(offers).toHaveAttribute('aria-readonly', 'true');
    expect(onChange).not.toHaveBeenCalled();
  });

  it('disables all checkboxes and forwards ref to FieldSet', () => {
    const ref = createRef<HTMLFieldSetElement>();
    render(
      <CheckBoxGroup ref={ref} name="subscriptions" legend="Subscriptions" disabled>
        <CheckBox value="news">News</CheckBox>
        <CheckBox value="offers">Offers</CheckBox>
      </CheckBoxGroup>,
    );

    screen.getAllByRole('checkbox').forEach((checkbox) => expect(checkbox).toBeDisabled());
    expect(ref.current).toBe(screen.getByRole('group', { name: 'Subscriptions' }));
  });
});
