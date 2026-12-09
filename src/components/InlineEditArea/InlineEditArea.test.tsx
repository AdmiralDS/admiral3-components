import { createRef } from 'react';

import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { InlineEditArea } from './InlineEditArea';

beforeEach(() => {
  vi.stubGlobal(
    'ResizeObserver',
    class {
      observe() {}
      disconnect() {}
    },
  );
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

it('applies root attributes and configures the field and buttons through their slots', () => {
  const onSave = vi.fn();
  render(
    <InlineEditArea
      data-testid="root"
      className="editor"
      defaultValue="Initial"
      onSave={onSave}
      slotProps={{
        editButton: { 'data-testid': 'edit', className: 'edit-slot' },
        control: { 'data-testid': 'field', className: 'field-slot', name: 'draft', form: 'draft-form' },
        saveButton: { 'data-testid': 'save', className: 'save-slot' },
        cancelButton: { 'data-testid': 'cancel', className: 'cancel-slot' },
      }}
    />,
  );

  const root = screen.getByTestId('root');
  expect(root).toHaveClass('editor');
  const edit = screen.getByRole('button', { name: 'Редактировать' });
  expect(edit).toHaveAttribute('data-testid', 'edit');
  expect(edit).toHaveClass('edit-slot');
  fireEvent.click(edit);
  const field = screen.getByRole('textbox');
  expect(field).toHaveAttribute('data-testid', 'field');
  expect(field).toHaveClass('field-slot');
  expect(field).toHaveAttribute('name', 'draft');
  expect(field).toHaveAttribute('form', 'draft-form');
  expect(screen.getByTestId('root')).toBe(root);
  const save = screen.getByRole('button', { name: 'Сохранить' });
  expect(save).toHaveAttribute('data-testid', 'save');
  expect(save).toHaveClass('save-slot');
  expect(screen.getByRole('button', { name: 'Отменить' })).toHaveClass('cancel-slot');
  expect(screen.getByTestId('cancel')).toHaveAccessibleName('Отменить');
  fireEvent.change(field, { target: { value: 'Updated' } });
  fireEvent.click(save);
  expect(onSave).toHaveBeenCalledWith('Updated');
});

it('uses the textarea slot handler and lets the root handler prevent saving on Enter', () => {
  const onSave = vi.fn();
  const onRootKeyDown = vi.fn();
  const onControlChange = vi.fn();
  const onChange = vi.fn();

  render(
    <InlineEditArea
      label="Описание"
      defaultEditing
      onSave={onSave}
      onChange={onChange}
      onKeyDown={(event) => {
        onRootKeyDown();
        event.preventDefault();
      }}
      slotProps={{
        control: { rows: 4, cols: 24, dirName: 'description.dir', wrap: 'hard', onChange: onControlChange },
      }}
    />,
  );

  const field = screen.getByRole('textbox', { name: 'Описание' });
  expect(field).toHaveAttribute('rows', '4');
  expect(field).toHaveAttribute('cols', '24');
  expect(field).toHaveAttribute('dirname', 'description.dir');
  expect(field).toHaveAttribute('wrap', 'hard');
  fireEvent.change(field, { target: { value: 'Черновик' } });
  expect(onControlChange).toHaveBeenCalledOnce();
  expect(onChange).not.toHaveBeenCalled();
  fireEvent.keyDown(field, { key: 'Enter', ctrlKey: true });
  expect(onRootKeyDown).toHaveBeenCalledOnce();
  expect(onSave).not.toHaveBeenCalled();
  expect(field).toBeInTheDocument();
});

describe('InlineEditArea', () => {
  it.each(['disabled', 'readOnly'] as const)('shows a neutral empty preview in %s mode', (state) => {
    const stateProps = { [state]: true };
    const { rerender } = render(<InlineEditArea data-testid="editor" {...stateProps} />);

    expect(screen.getByTestId('editor')).not.toHaveTextContent(/\S/);
    expect(screen.queryByRole('button')).not.toBeInTheDocument();

    rerender(<InlineEditArea data-testid="editor" placeholder="Нет значения" {...stateProps} />);
    expect(screen.getByTestId('editor')).toHaveTextContent('Нет значения');
  });

  it('keeps the root ref stable and attaches the native field ref only while editing', () => {
    const ref = vi.fn();
    const fieldRef = createRef<HTMLTextAreaElement>();
    render(
      <InlineEditArea
        id="editor"
        className="editor"
        data-testid="editor"
        aria-label="Редактор"
        label="Название"
        defaultValue="Initial"
        ref={ref}
        controlRef={fieldRef}
        maxLength={30}
      />,
    );
    const root = screen.getByTestId('editor');
    expect(root).toBe(ref.mock.calls[0]?.[0]);
    expect(root).toBeInstanceOf(HTMLDivElement);
    expect(root).toHaveAttribute('id', 'editor');
    expect(root).toHaveAttribute('aria-label', 'Редактор');
    expect(root).toHaveClass('editor');
    expect(fieldRef.current).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Редактировать' }));
    const field = screen.getByRole('textbox', { name: 'Название' });
    expect(fieldRef.current).toBe(field);
    expect(root).toContainElement(field);
    expect(field).toHaveFocus();
    expect(fieldRef.current?.selectionStart).toBe(7);
    expect(field).toHaveAttribute('maxlength', '30');
    expect(field).toHaveAttribute('rows', '1');
    expect(field.id).not.toBe(root.id);
    expect(screen.getByLabelText('Название')).toBe(field);
    fireEvent.keyDown(field, { key: 'Escape' });
    expect(fieldRef.current).toBeNull();
    expect(root).toContainElement(screen.getByRole('button', { name: 'Редактировать' }));
    expect(ref).toHaveBeenCalledExactlyOnceWith(root);
  });

  it('saves a draft only on confirmation and restores trigger focus', () => {
    const onSave = vi.fn();
    render(<InlineEditArea defaultValue="Initial" onSave={onSave} />);
    fireEvent.click(screen.getByRole('button', { name: 'Редактировать' }));
    fireEvent.change(screen.getByRole('textbox'), { target: { value: 'Updated' } });
    expect(onSave).not.toHaveBeenCalled();
    fireEvent.keyDown(screen.getByRole('textbox'), { key: 'Enter', ctrlKey: true });
    expect(onSave).toHaveBeenCalledExactlyOnceWith('Updated');
    expect(screen.getByRole('button', { name: 'Редактировать' })).toHaveFocus();
    fireEvent.click(screen.getByRole('button', { name: 'Редактировать' }));
    expect(screen.getByRole('textbox')).toHaveValue('Updated');
  });

  it('cancels a draft on Escape, including from an action button', () => {
    const onCancel = vi.fn();
    render(<InlineEditArea defaultValue="Initial" onCancel={onCancel} defaultEditing />);
    fireEvent.change(screen.getByRole('textbox'), { target: { value: 'Discard' } });
    fireEvent.keyDown(screen.getByRole('button', { name: 'Отменить' }), { key: 'Escape' });
    expect(onCancel).toHaveBeenCalledExactlyOnceWith('Initial');
    expect(screen.getByRole('button', { name: 'Редактировать' })).toHaveFocus();
    fireEvent.click(screen.getByRole('button', { name: 'Редактировать' }));
    expect(screen.getByRole('textbox')).toHaveValue('Initial');
  });

  it('cancels when focus leaves without stealing focus', async () => {
    const onCancel = vi.fn();
    render(
      <>
        <InlineEditArea defaultValue="Initial" defaultEditing onCancel={onCancel} />
        <button>Outside</button>
      </>,
    );
    const outside = screen.getByRole('button', { name: 'Outside' });
    outside.focus();
    await waitFor(() => expect(onCancel).toHaveBeenCalledExactlyOnceWith('Initial'));
    expect(outside).toHaveFocus();
    expect(screen.queryByRole('textbox')).not.toBeInTheDocument();
  });

  it('keeps action clicks inside the session and supports both buttons', () => {
    const onSave = vi.fn();
    const onCancel = vi.fn();
    render(<InlineEditArea defaultValue="Initial" defaultEditing onSave={onSave} onCancel={onCancel} />);
    const save = screen.getByRole('button', { name: 'Сохранить' });
    fireEvent.pointerDown(save);
    fireEvent.click(save);
    expect(onSave).toHaveBeenCalledExactlyOnceWith('Initial');
    expect(onCancel).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole('button', { name: 'Редактировать' }));
    fireEvent.click(screen.getByRole('button', { name: 'Отменить' }));
    expect(onCancel).toHaveBeenCalledExactlyOnceWith('Initial');
  });

  it('leaves ownership of a controlled committed value to the consumer', () => {
    const onSave = vi.fn();
    const { rerender } = render(<InlineEditArea value="Initial" defaultEditing onSave={onSave} />);
    fireEvent.change(screen.getByRole('textbox'), { target: { value: 'Draft' } });
    fireEvent.click(screen.getByRole('button', { name: 'Сохранить' }));
    expect(onSave).toHaveBeenCalledExactlyOnceWith('Draft');
    expect(screen.getByText('Initial', { exact: true })).toBeVisible();
    rerender(<InlineEditArea value="Accepted" onSave={onSave} />);
    fireEvent.click(screen.getByRole('button', { name: 'Редактировать' }));
    expect(screen.getByRole('textbox')).toHaveValue('Accepted');
  });

  it.each([{ status: 'error' }, { status: 'success', slotProps: { control: { status: 'error' } } }] as const)(
    'blocks saving on error while keeping cancellation available (%j)',
    (statusProps) => {
      const onSave = vi.fn();
      render(
        <InlineEditArea defaultValue="Initial" defaultEditing description="Ошибка" onSave={onSave} {...statusProps} />,
      );
      expect(screen.getByRole('textbox')).toHaveAccessibleDescription('Ошибка');
      expect(screen.getByRole('textbox')).toHaveAttribute('aria-invalid', 'true');
      expect(screen.getByRole('button', { name: 'Сохранить' })).toBeDisabled();
      fireEvent.keyDown(screen.getByRole('textbox'), { key: 'Enter', ctrlKey: true });
      expect(onSave).not.toHaveBeenCalled();
      fireEvent.click(screen.getByRole('button', { name: 'Отменить' }));
      expect(screen.queryByRole('textbox')).not.toBeInTheDocument();
    },
  );

  it('honors native validity before saving', () => {
    const onSave = vi.fn();
    render(<InlineEditArea defaultEditing required onSave={onSave} />);
    fireEvent.keyDown(screen.getByRole('textbox'), { key: 'Enter', ctrlKey: true });
    expect(onSave).not.toHaveBeenCalled();
    expect(screen.getByRole('textbox')).toBeInvalid();
  });

  it('honors prevented keys and IME composition', () => {
    const onSave = vi.fn();
    const { rerender } = render(
      <InlineEditArea defaultEditing onSave={onSave} onKeyDown={(event) => event.preventDefault()} />,
    );
    fireEvent.keyDown(screen.getByRole('textbox'), { key: 'Enter', ctrlKey: true });
    expect(onSave).not.toHaveBeenCalled();
    rerender(<InlineEditArea defaultEditing onSave={onSave} />);
    fireEvent.keyDown(screen.getByRole('textbox'), { ...{ key: 'Enter', ctrlKey: true }, isComposing: true });
    expect(onSave).not.toHaveBeenCalled();
  });

  it.each(['disabled', 'readOnly'] as const)('prevents editing when %s', (prop) => {
    render(<InlineEditArea defaultValue="Initial" {...{ [prop]: true }} />);
    const previewText = screen.getByText('Initial');
    expect(previewText).toBeVisible();
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
    fireEvent.click(previewText);
    expect(screen.queryByRole('textbox')).not.toBeInTheDocument();
  });

  it('keeps zero-valued slots and omits empty descriptions', () => {
    const { rerender } = render(<InlineEditArea defaultEditing label={0} description={0} />);
    expect(screen.getByRole('textbox', { name: '0' })).toHaveAccessibleDescription('0');
    rerender(<InlineEditArea defaultEditing label={false} description="" />);
    expect(screen.getByRole('textbox')).not.toHaveAttribute('aria-describedby');
  });
});

it('keeps Enter for newlines and accepts Cmd+Enter', () => {
  const onSave = vi.fn();
  render(<InlineEditArea defaultValue="Line 1" defaultEditing onSave={onSave} />);
  const field = screen.getByRole('textbox');
  expect(fireEvent.keyDown(field, { key: 'Enter' })).toBe(true);
  expect(onSave).not.toHaveBeenCalled();
  fireEvent.change(field, { target: { value: 'Line 1\nLine 2' } });
  fireEvent.keyDown(field, { key: 'Enter', metaKey: true });
  expect(onSave).toHaveBeenCalledExactlyOnceWith('Line 1\nLine 2');
});

it('discards an open session when disabled externally', () => {
  const { rerender } = render(<InlineEditArea defaultValue="Saved" defaultEditing />);
  fireEvent.change(screen.getByRole('textbox'), { target: { value: 'Draft' } });
  rerender(<InlineEditArea defaultValue="Saved" disabled />);
  expect(screen.queryByRole('textbox')).not.toBeInTheDocument();
  rerender(<InlineEditArea defaultValue="Saved" />);
  fireEvent.click(screen.getByRole('button', { name: 'Редактировать' }));
  expect(screen.getByRole('textbox')).toHaveValue('Saved');
});

it('uses the edit button name from slotProps instead of the default', () => {
  render(
    <InlineEditArea
      label="Описание"
      defaultValue="Первая строка"
      slotProps={{ editButton: { 'aria-label': 'Редактировать описание' } }}
    />,
  );
  expect(screen.getByRole('button')).toHaveAccessibleName('Редактировать описание');
});

it('provides an accessible editor name without an optional label', () => {
  render(<InlineEditArea defaultEditing />);
  expect(screen.getByRole('textbox', { name: 'Редактируемый текст' })).toBeVisible();
});
