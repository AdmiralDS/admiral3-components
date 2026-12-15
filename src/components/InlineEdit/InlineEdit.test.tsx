import { createRef, useState } from 'react';

import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { css } from 'styled-components';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { InlineEdit } from './InlineEdit';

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

it('applies root styling and configures the field and buttons through their slots', () => {
  const onSave = vi.fn();
  render(
    <InlineEdit
      data-testid="root"
      className="editor"
      cssMixin={css`
        min-width: 120px;
      `}
      defaultValue="Initial"
      onSave={onSave}
      slotProps={{
        editButton: { 'data-testid': 'edit', className: 'edit-slot' },
        control: { 'data-testid': 'field', className: 'field-slot', name: 'draft', form: 'draft-form' },
        saveButton: {
          'data-testid': 'save',
          className: 'save-slot',
          cssMixin: css`
            --test-slot: save;
          `,
        },
        cancelButton: { 'data-testid': 'cancel', className: 'cancel-slot' },
      }}
    />,
  );

  const root = screen.getByTestId('root');
  expect(root).toHaveClass('editor');
  expect(root).toHaveStyle({ minWidth: '120px' });
  expect(root).not.toHaveAttribute('cssMixin');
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
  expect(getComputedStyle(save).getPropertyValue('--test-slot')).toBe('save');
  expect(save).not.toHaveAttribute('cssMixin');
  expect(screen.getByRole('button', { name: 'Отменить' })).toHaveClass('cancel-slot');
  expect(screen.getByTestId('cancel')).toHaveAccessibleName('Отменить');
  fireEvent.change(field, { target: { value: 'Updated' } });
  fireEvent.click(save);
  expect(onSave).toHaveBeenCalledWith('Updated');
});

it('lets slot props override defaults while keeping label and focus refs connected', () => {
  const controlRef = createRef<HTMLInputElement>();
  const slotControlRef = createRef<HTMLInputElement>();
  const editButtonRef = createRef<HTMLButtonElement>();
  const onSave = vi.fn();
  const onSaveClick = vi.fn();

  render(
    <InlineEdit
      controlRef={controlRef}
      defaultValue="name@example.com"
      label="Имя"
      maxLength={30}
      onSave={onSave}
      slotProps={{
        editButton: { ref: editButtonRef, id: 'custom-edit', 'aria-label': 'Изменить имя' },
        control: { ref: slotControlRef, id: 'custom-control', maxLength: 40, list: 'names', type: 'email' },
        saveButton: { 'aria-label': 'Сохранить имя', onClick: onSaveClick, children: 'Готово', appearance: 'outline' },
        cancelButton: { 'aria-label': 'Отменить изменение имени' },
      }}
    />,
  );

  const pencil = screen.getByRole('button', { name: 'Изменить имя' });
  const label = screen.getByText('Имя');
  expect(label).toHaveAttribute('for', 'custom-edit');
  expect(editButtonRef.current).toBe(pencil);
  fireEvent.click(pencil);

  const field = screen.getByLabelText('Имя');
  expect(label).toHaveAttribute('for', 'custom-control');
  expect(slotControlRef.current).toBe(field);
  expect(controlRef.current).toBe(field);
  expect(field).toHaveFocus();
  expect(field).toHaveAttribute('maxlength', '40');
  expect(field).toHaveAttribute('list', 'names');
  expect(field).toHaveAttribute('type', 'email');

  const save = screen.getByRole('button', { name: 'Сохранить имя' });
  expect(save).toHaveTextContent('Готово');
  expect(save).toHaveAttribute('data-appearance', 'outline');
  fireEvent.click(save);
  expect(onSaveClick).toHaveBeenCalledOnce();
  expect(onSave).not.toHaveBeenCalled();
  expect(field).toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: 'Отменить изменение имени' }));
  expect(editButtonRef.current).toHaveFocus();
  expect(slotControlRef.current).toBeNull();
  expect(controlRef.current).toBeNull();
});

describe('InlineEdit', () => {
  it.each(['save', 'cancel'] as const)(
    'delivers %s only once when an outside click completes and unmounts the editor',
    (action) => {
      const actionRef = createRef<HTMLButtonElement>();
      const onComplete = vi.fn();

      function Example() {
        const [mounted, setMounted] = useState(true);
        const complete = (value: string) => {
          onComplete(value);
          setMounted(false);
        };

        return (
          <>
            {mounted && (
              <InlineEdit
                defaultEditing
                defaultValue="Initial"
                blurBehavior={action}
                onSave={complete}
                onCancel={complete}
                slotProps={{ [action === 'save' ? 'saveButton' : 'cancelButton']: { ref: actionRef } }}
              />
            )}
            <button type="button" onClick={() => actionRef.current?.click()}>
              Complete
            </button>
          </>
        );
      }

      vi.useFakeTimers();
      try {
        render(<Example />);
        fireEvent.change(screen.getByRole('textbox'), { target: { value: 'Draft' } });
        fireEvent.click(screen.getByRole('button', { name: 'Complete' }));
        expect(screen.queryByRole('textbox')).not.toBeInTheDocument();
        act(() => vi.runOnlyPendingTimers());
        expect(onComplete).toHaveBeenCalledExactlyOnceWith(action === 'save' ? 'Draft' : 'Initial');
      } finally {
        vi.useRealTimers();
      }
    },
  );

  it.each([
    { autoFocus: true, reactStrictMode: false },
    { autoFocus: false, reactStrictMode: true },
  ])('keeps focus outside after the initial onFocus redirects it (%j)', ({ autoFocus, reactStrictMode }) => {
    const outsideRef = createRef<HTMLButtonElement>();
    const onFocus = vi.fn().mockImplementationOnce(() => outsideRef.current?.focus());
    const onSave = vi.fn();

    render(
      <>
        <button ref={outsideRef} type="button">
          Outside
        </button>
        <InlineEdit
          defaultEditing
          blurBehavior="save"
          onSave={onSave}
          slotProps={{ control: { autoFocus, onFocus } }}
        />
      </>,
      { reactStrictMode },
    );

    expect(onFocus).toHaveBeenCalledOnce();
    expect(outsideRef.current).toHaveFocus();
    expect(screen.getByRole('textbox')).toBeInTheDocument();
    expect(onSave).not.toHaveBeenCalled();
  });

  it.each(['disabled', 'readOnly'] as const)('shows a neutral empty preview in %s mode', (state) => {
    const stateProps = { [state]: true };
    const { rerender } = render(<InlineEdit data-testid="editor" {...stateProps} />);

    expect(screen.getByTestId('editor')).not.toHaveTextContent(/\S/);
    expect(screen.queryByRole('button')).not.toBeInTheDocument();

    rerender(<InlineEdit data-testid="editor" placeholder="Нет значения" {...stateProps} />);
    expect(screen.getByTestId('editor')).toHaveTextContent('Нет значения');
  });

  it('keeps the root ref stable and attaches the native field ref only while editing', () => {
    const ref = vi.fn();
    const fieldRef = createRef<HTMLInputElement>();
    render(
      <InlineEdit
        id="editor"
        className="editor"
        data-testid="editor"
        aria-label="Редактор"
        label="Название"
        defaultValue="Initial"
        ref={ref}
        controlRef={fieldRef}
        maxLength={30}
        slotProps={{ control: { pattern: '[a-z]+' } }}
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
    expect(field).toHaveAttribute('pattern', '[a-z]+');
    expect(field.id).not.toBe(root.id);
    expect(screen.getByLabelText('Название')).toBe(field);
    fireEvent.keyDown(field, { key: 'Escape' });
    expect(fieldRef.current).toBeNull();
    expect(root).toContainElement(screen.getByRole('button', { name: 'Редактировать' }));
    expect(ref).toHaveBeenCalledExactlyOnceWith(root);
  });

  it.each([{ key: 'Enter' }, { key: 'Enter', ctrlKey: true }, { key: 'Enter', metaKey: true }])(
    'saves a draft on $key and restores trigger focus (Ctrl=$ctrlKey, Cmd=$metaKey)',
    (key) => {
      const onSave = vi.fn();
      render(<InlineEdit defaultValue="Initial" onSave={onSave} />);
      fireEvent.click(screen.getByRole('button', { name: 'Редактировать' }));
      fireEvent.change(screen.getByRole('textbox'), { target: { value: 'Updated' } });
      expect(onSave).not.toHaveBeenCalled();
      fireEvent.keyDown(screen.getByRole('textbox'), key);
      expect(onSave).toHaveBeenCalledExactlyOnceWith('Updated');
      expect(screen.getByRole('button', { name: 'Редактировать' })).toHaveFocus();
      fireEvent.click(screen.getByRole('button', { name: 'Редактировать' }));
      expect(screen.getByRole('textbox')).toHaveValue('Updated');
    },
  );

  it('cancels a draft on Escape, including from an action button', () => {
    const onCancel = vi.fn();
    render(<InlineEdit defaultValue="Initial" onCancel={onCancel} defaultEditing />);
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
        <InlineEdit defaultValue="Initial" defaultEditing onCancel={onCancel} />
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
    render(<InlineEdit defaultValue="Initial" defaultEditing onSave={onSave} onCancel={onCancel} />);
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
    const { rerender } = render(<InlineEdit value="Initial" defaultEditing onSave={onSave} />);
    fireEvent.change(screen.getByRole('textbox'), { target: { value: 'Draft' } });
    fireEvent.click(screen.getByRole('button', { name: 'Сохранить' }));
    expect(onSave).toHaveBeenCalledExactlyOnceWith('Draft');
    expect(screen.getByText('Initial', { exact: true })).toBeVisible();
    rerender(<InlineEdit value="Accepted" onSave={onSave} />);
    fireEvent.click(screen.getByRole('button', { name: 'Редактировать' }));
    expect(screen.getByRole('textbox')).toHaveValue('Accepted');
  });

  it('blocks saving on error while keeping cancellation available', () => {
    const onSave = vi.fn();
    render(<InlineEdit defaultValue="Initial" defaultEditing status="error" description="Ошибка" onSave={onSave} />);
    expect(screen.getByRole('textbox')).toHaveAccessibleDescription('Ошибка');
    expect(screen.getByRole('textbox')).toHaveAttribute('aria-invalid', 'true');
    expect(screen.getByRole('button', { name: 'Сохранить' })).toBeDisabled();
    fireEvent.keyDown(screen.getByRole('textbox'), { key: 'Enter' });
    expect(onSave).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole('button', { name: 'Отменить' }));
    expect(screen.queryByRole('textbox')).not.toBeInTheDocument();
  });

  it('shows success while editing and allows saving', () => {
    const onSave = vi.fn();
    render(<InlineEdit defaultValue="Initial" status="success" onSave={onSave} />);
    fireEvent.click(screen.getByRole('button', { name: 'Редактировать' }));
    const field = screen.getByRole('textbox');
    expect(field.parentElement).toHaveAttribute('data-status', 'success');
    fireEvent.change(field, { target: { value: 'Updated' } });
    fireEvent.click(screen.getByRole('button', { name: 'Сохранить' }));
    expect(onSave).toHaveBeenCalledExactlyOnceWith('Updated');
    expect(screen.getByText('Updated', { exact: true })).toBeVisible();
    expect(field).not.toBeInTheDocument();
  });

  it('uses the slot status for both explicit and blur saving', () => {
    const onSave = vi.fn();
    const editor = (status: 'error' | 'success', slotStatus: 'error' | 'success') => (
      <>
        <InlineEdit
          defaultEditing
          defaultValue="Draft"
          status={status}
          blurBehavior="save"
          onSave={onSave}
          slotProps={{ control: { status: slotStatus } }}
        />
        <button type="button">Outside</button>
      </>
    );

    vi.useFakeTimers();
    try {
      const { rerender } = render(editor('success', 'error'));
      const field = screen.getByRole('textbox');
      const outside = screen.getByRole('button', { name: 'Outside' });
      const save = screen.getByRole('button', { name: 'Сохранить' });
      expect(field).toHaveAttribute('aria-invalid', 'true');
      expect(save).toBeDisabled();
      fireEvent.keyDown(field, { key: 'Enter' });
      fireEvent.click(outside);
      act(() => vi.runOnlyPendingTimers());
      expect(onSave).not.toHaveBeenCalled();
      expect(field).toBeInTheDocument();

      rerender(editor('error', 'success'));
      expect(field).not.toHaveAttribute('aria-invalid');
      expect(save).toBeEnabled();
      fireEvent.click(outside);
      act(() => vi.runOnlyPendingTimers());
      expect(onSave).toHaveBeenCalledExactlyOnceWith('Draft');
    } finally {
      vi.useRealTimers();
    }
  });

  it('honors native validity before saving', () => {
    const onSave = vi.fn();
    render(<InlineEdit defaultEditing required slotProps={{ control: { pattern: '[a-z]+' } }} onSave={onSave} />);
    const field = screen.getByRole('textbox');
    fireEvent.keyDown(field, { key: 'Enter' });
    expect(onSave).not.toHaveBeenCalled();
    expect(field).toBeInvalid();

    fireEvent.change(field, { target: { value: '123' } });
    fireEvent.keyDown(field, { key: 'Enter' });
    expect(onSave).not.toHaveBeenCalled();
    expect(field).toBeInvalid();

    fireEvent.change(field, { target: { value: 'valid' } });
    fireEvent.keyDown(field, { key: 'Enter' });
    expect(onSave).toHaveBeenCalledExactlyOnceWith('valid');
  });

  it('honors prevented keys and IME composition', () => {
    const onSave = vi.fn();
    const { rerender } = render(
      <InlineEdit
        defaultEditing
        onSave={onSave}
        onKeyDown={(event) => {
          expect(event.currentTarget).toBeInstanceOf(HTMLDivElement);
          event.preventDefault();
        }}
      />,
    );
    fireEvent.keyDown(screen.getByRole('textbox'), { key: 'Enter' });
    expect(onSave).not.toHaveBeenCalled();
    rerender(<InlineEdit defaultEditing onSave={onSave} />);
    fireEvent.keyDown(screen.getByRole('textbox'), { ...{ key: 'Enter' }, isComposing: true });
    expect(onSave).not.toHaveBeenCalled();
  });

  it.each(['disabled', 'readOnly'] as const)('prevents editing when %s', (prop) => {
    render(<InlineEdit defaultValue="Initial" {...{ [prop]: true }} />);
    const previewText = screen.getByText('Initial');
    expect(previewText).toBeVisible();
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
    fireEvent.click(previewText);
    expect(screen.queryByRole('textbox')).not.toBeInTheDocument();
  });

  it('keeps zero-valued slots and omits empty descriptions', () => {
    const { rerender } = render(<InlineEdit defaultEditing label={0} description={0} />);
    expect(screen.getByRole('textbox', { name: '0' })).toHaveAccessibleDescription('0');
    rerender(<InlineEdit defaultEditing label={false} description="" />);
    expect(screen.getByRole('textbox')).not.toHaveAttribute('aria-describedby');
  });
});

it('discards an open session when disabled externally', () => {
  const { rerender } = render(<InlineEdit defaultValue="Saved" defaultEditing />);
  fireEvent.change(screen.getByRole('textbox'), { target: { value: 'Draft' } });
  rerender(<InlineEdit defaultValue="Saved" disabled />);
  expect(screen.queryByRole('textbox')).not.toBeInTheDocument();
  rerender(<InlineEdit defaultValue="Saved" />);
  fireEvent.click(screen.getByRole('button', { name: 'Редактировать' }));
  expect(screen.getByRole('textbox')).toHaveValue('Saved');
});

it('provides an accessible editor name without an optional label', () => {
  render(<InlineEdit defaultEditing />);
  expect(screen.getByRole('textbox', { name: 'Редактируемый текст' })).toBeVisible();
});
