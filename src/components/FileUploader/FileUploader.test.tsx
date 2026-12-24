import { createRef } from 'react';

import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { defaultValidateFiles, FileInput, FileUploader, type FileUploaderItem } from './index';
import { FormItem } from '../FormItem';

afterEach(cleanup);

describe('FileUploader', () => {
  it.each(['enabled', 'disabled', 'absent'])('focuses the adjacent file after removal (preview: %s)', (preview) => {
    const onPreview = vi.fn();
    const onFocus = vi.fn();
    const files = ['a', 'b', 'c'].map((id) => ({ id, name: id }));
    const field = (items: FileUploaderItem[]) => (
      <FileUploader
        files={items}
        aria-label="Файлы"
        onFilePreview={preview === 'absent' ? undefined : onPreview}
        slotProps={{ item: { onFocus, slotProps: { preview: { disabled: preview === 'disabled' } } } }}
      />
    );
    const { rerender } = render(field(files));
    const remove = (name: string) => {
      const button = screen.getByRole('button', { name: `Удалить ${name}` });
      button.focus();
      fireEvent.click(button);
      expect(button).toHaveFocus();
    };

    remove('b');
    onFocus.mockClear();
    rerender(field([files[0], files[2]]));
    expect(onFocus).toHaveBeenCalledTimes(1);
    expect(onPreview).not.toHaveBeenCalled();
    const focusTarget = (name: string, index: number) =>
      preview === 'enabled'
        ? screen.getByRole('button', { name })
        : screen.getAllByRole('listitem')[index].firstElementChild;
    expect(focusTarget('c', 1)).toHaveFocus();
    remove('c');
    rerender(field([files[0]]));
    expect(focusTarget('a', 0)).toHaveFocus();
    remove('a');
    rerender(field([]));
    expect(screen.getByLabelText('Файлы')).toHaveFocus();
  });

  it('returns focus to the custom trigger after removing the only file', () => {
    render(<FileUploader aria-label="Файлы" renderCustomFileInput={() => <button type="button">Выбрать</button>} />);
    fireEvent.change(screen.getByLabelText('Файлы'), { target: { files: [new File([], 'a')] } });
    const remove = screen.getByRole('button', { name: 'Удалить a' });
    remove.focus();
    fireEvent.click(remove);
    expect(screen.getByRole('button', { name: 'Выбрать' })).toHaveFocus();
  });

  it('clears uncontrolled files on reset without notifying onFilesChange', async () => {
    const onFilesChange = vi.fn();
    render(
      <form>
        <FileUploader required aria-label="Документы" onFilesChange={onFilesChange} />
      </form>,
    );
    const input = screen.getByLabelText<HTMLInputElement>('Документы');
    fireEvent.change(input, { target: { files: [new File(['report'], 'report.pdf')] } });
    expect(screen.getByRole('listitem')).toHaveTextContent('report.pdf');
    onFilesChange.mockClear();

    input.form!.reset();
    await waitFor(() => expect(screen.queryByRole('listitem')).toBeNull());
    expect(input.validationMessage).toBe('Добавьте файл');
    expect(onFilesChange).not.toHaveBeenCalled();
  });

  it('updates validation for an uncontrolled list after selection and removal', () => {
    render(<FileUploader required aria-label="Документы" />);
    const input = screen.getByLabelText<HTMLInputElement>('Документы');
    expect(input.validationMessage).toBe('Добавьте файл');
    fireEvent.change(input, { target: { files: [new File(['report'], 'report.pdf')] } });
    expect(input.checkValidity()).toBe(true);
    fireEvent.click(screen.getByRole('button', { name: 'Удалить report.pdf' }));
    expect(input.validationMessage).toBe('Добавьте файл');
  });

  it('validates preloaded items and restores native required when the last item is removed', () => {
    const field = (files: FileUploaderItem[]) => (
      <FormItem label="Документы" htmlFor="docs" required>
        <FileUploader id="docs" files={files} required={false} />
      </FormItem>
    );
    const { rerender } = render(field([{ id: 'existing', name: 'stored.pdf' }]));
    const input = screen.getByLabelText<HTMLInputElement>('Документы');
    expect(input.files).toHaveLength(0);
    expect(input.checkValidity()).toBe(true);

    rerender(field([]));
    expect(input.validity.valueMissing).toBe(true);
    expect(input.validationMessage).toBe('Добавьте файл');
  });

  it('blocks submission for an upload error until the status changes', () => {
    const first = { id: 'one', name: 'first.pdf' };
    const second = { id: 'two', name: 'second.pdf' };
    const field = (item: FileUploaderItem) => (
      <form aria-label="Форма">
        <FileUploader files={[first, item]} aria-label="Документы" />
      </form>
    );
    const { rerender } = render(field({ ...second, status: 'error' }));
    const form = screen.getByRole<HTMLFormElement>('form');
    const input = screen.getByLabelText<HTMLInputElement>('Документы');
    expect(form.checkValidity()).toBe(false);
    expect(input.validationMessage).toBe('Не удалось загрузить файл');
    expect(screen.getByText(input.validationMessage)).toBeInTheDocument();
    rerender(field({ ...second, status: 'error', errorMessage: 'Повторите загрузку' }));
    expect(input.validationMessage).toBe('Повторите загрузку');
    expect(screen.getByText(input.validationMessage)).toBeInTheDocument();
    expect(screen.queryByText('Не удалось загрузить файл')).toBeNull();
    rerender(field({ ...second, status: 'uploaded' }));
    expect(screen.queryByText('Повторите загрузку')).toBeNull();
    expect(form.checkValidity()).toBe(true);
  });

  it('lets the application extend or disable validation, including required from FormItem', () => {
    const validate = (files: readonly FileUploaderItem[], required: boolean) =>
      defaultValidateFiles(files, required) || (files.length < 2 ? 'Добавьте второй файл' : '');
    const field = (files: FileUploaderItem[], validateFiles = validate) => (
      <FormItem required>
        <FileUploader aria-label="Документы" files={files} validateFiles={validateFiles} />
      </FormItem>
    );
    const { rerender } = render(field([]));
    const input = screen.getByLabelText<HTMLInputElement>('Документы');
    expect(input.validationMessage).toBe('Добавьте файл');
    rerender(field([{ id: 'one', name: 'first.pdf' }]));
    expect(input.validationMessage).toBe('Добавьте второй файл');
    rerender(field([]));
    rerender(field([], () => ''));
    expect(input.checkValidity()).toBe(true);
  });

  it('accepts pending uploads by default and lets an application reject them', () => {
    const files: FileUploaderItem[] = [
      { id: 'one', name: 'first.pdf', status: 'queue' },
      { id: 'two', name: 'second.pdf', status: 'loading' },
    ];
    expect(defaultValidateFiles(files, true)).toBe('');
    expect(defaultValidateFiles([], false)).toBe('');
    const { rerender } = render(<FileUploader files={files} aria-label="Документы" />);
    const input = screen.getByLabelText<HTMLInputElement>('Документы');
    expect(input.checkValidity()).toBe(true);
    rerender(<FileUploader files={files} aria-label="Документы" validateFiles={() => 'Дождитесь загрузки'} />);
    expect(input.validationMessage).toBe('Дождитесь загрузки');
  });

  it('allows multiple files by default in both components', () => {
    const { rerender } = render(<FileInput aria-label="Файлы" />);
    expect(screen.getByLabelText('Файлы')).toHaveAttribute('multiple');
    rerender(<FileUploader aria-label="Файлы" />);
    expect(screen.getByLabelText('Файлы')).toHaveAttribute('multiple');
  });

  it.each([true, false])('appends or replaces the full list with multiple=%s', (multiple) => {
    const onFilesChange = vi.fn();
    const previous = { id: 'existing', name: 'previous.pdf' };
    const file = new File(['report'], 'report.pdf');
    render(<FileUploader aria-label="Файлы" multiple={multiple} files={[previous]} onFilesChange={onFilesChange} />);

    fireEvent.change(screen.getByLabelText('Файлы'), { target: { files: [file] } });

    const added = expect.objectContaining({ file, name: file.name });
    expect(onFilesChange).toHaveBeenCalledWith(multiple ? [previous, added] : [added]);
  });

  it('forwards the ref and native attributes to the file field', () => {
    const ref = createRef<HTMLInputElement>();
    render(<FileUploader ref={ref} aria-label="Документы" name="files" accept=".pdf" />);

    const input = screen.getByLabelText('Документы');
    expect(ref.current).toBe(input);
    expect(input).toHaveAccessibleName('Документы');
    expect(input).toHaveAttribute('type', 'file');
    expect(input).toHaveAttribute('accept', '.pdf');
    expect(input).toHaveAttribute('name', 'files');
  });

  it('uses the label, required state and error of FormItem', () => {
    render(
      <FormItem
        label="Документы"
        htmlFor="files"
        required
        status="error"
        description={<span id="error">Добавьте файл</span>}
      >
        <FileInput id="files" aria-describedby="error" dropAreaText="Выберите PDF" />
      </FormItem>,
    );

    const input = screen.getByLabelText('Документы');
    expect(input).toHaveAccessibleName('Документы Выберите PDF');
    expect(input).toHaveAccessibleDescription('Добавьте файл');
    expect(input).toBeRequired();
    expect(input).toBeInvalid();
    expect(input).toHaveAttribute('aria-invalid', 'true');
  });

  it('preserves selected files when switching between the drop area and a custom button', () => {
    const ref = createRef<HTMLInputElement>();
    const file = new File(['report'], 'report.pdf');
    const { rerender } = render(<FileInput ref={ref} />);
    const input = ref.current!;
    fireEvent.change(input, { target: { files: [file] } });

    rerender(<FileInput ref={ref} renderCustomFileInput={() => <button type="button">Выбрать</button>} />);
    expect(ref.current).toBe(input);
    expect(ref.current?.files?.[0]).toBe(file);

    rerender(<FileInput ref={ref} />);
    expect(ref.current).toBe(input);
    expect(ref.current?.files?.[0]).toBe(file);
  });

  it('lets the caller override tabIndex when a custom file input handles focus', () => {
    const ref = createRef<HTMLInputElement>();
    const renderCustomFileInput = () => <button type="button">Выбрать файл</button>;
    const { rerender } = render(<FileInput ref={ref} renderCustomFileInput={renderCustomFileInput} />);
    expect(ref.current).toHaveAttribute('tabindex', '-1');
    rerender(<FileInput ref={ref} renderCustomFileInput={renderCustomFileInput} tabIndex={0} />);
    expect(ref.current).toHaveAttribute('tabindex', '0');
  });

  it('links the drop area label to the file field without an explicit id', () => {
    render(<FileInput dropAreaText="Выберите PDF" />);
    const input = screen.getByLabelText('Выберите PDF');
    expect(input).toHaveAccessibleName('Выберите PDF');
    expect(input).not.toHaveAttribute('aria-label');
  });

  it('combines the drop area label with a dynamic external label', () => {
    const ref = createRef<HTMLInputElement>();
    const field = (withLabel: boolean) => (
      <>
        {withLabel && <label htmlFor="files">Документы</label>}
        <FileInput ref={ref} id="files" dropAreaText="Выберите документы" />
      </>
    );
    const { rerender } = render(field(false));

    expect(ref.current).toHaveAccessibleName('Выберите документы');
    rerender(field(true));
    expect(ref.current).toHaveAccessibleName('Документы Выберите документы');
    rerender(field(false));
    expect(ref.current).toHaveAccessibleName('Выберите документы');
    expect(ref.current).not.toHaveAttribute('aria-describedby');
  });

  it('keeps the previous file and skips change when a drop is fully rejected', () => {
    const onChange = vi.fn();
    render(<FileInput aria-label="Документы" accept=".pdf" onChange={onChange} />);

    const input = screen.getByLabelText<HTMLInputElement>('Документы');
    const selectedFile = new File(['report'], 'report.pdf', { type: 'application/pdf' });
    fireEvent.change(input, { target: { files: [selectedFile] } });
    onChange.mockClear();

    fireEvent.drop(input, {
      dataTransfer: {
        types: ['Files'],
        files: [new File(['image'], 'wrong.png', { type: 'image/png' })],
      },
    });

    expect(onChange).not.toHaveBeenCalled();
    expect(Array.from(input.files ?? [])).toEqual([selectedFile]);
  });

  it('passes attributes to the container, list and rows while keeping input attributes separate', () => {
    render(
      <FileUploader
        aria-label="Выбрать файлы"
        files={[{ id: 'one', name: 'one.pdf' }]}
        slotProps={{
          container: { 'data-testid': 'uploader' },
          list: { 'aria-label': 'Вложения' },
          item: { 'data-testid': 'file-row' },
        }}
      />,
    );

    const container = screen.getByTestId('uploader');
    const list = screen.getByRole('list', { name: 'Вложения' });
    expect(container).toContainElement(screen.getByLabelText('Выбрать файлы'));
    expect(container).toContainElement(list);
    expect(list).toContainElement(screen.getByTestId('file-row'));
  });

  it('applies shared slotProps.item to every row and lets onRemove replace built-in removal', () => {
    const files = [
      { id: 'one', name: 'one.pdf', size: 10 },
      { id: 'two', name: 'two.pdf', size: 20 },
    ];
    const onFilesChange = vi.fn();
    const onRemove = vi.fn();
    render(
      <FileUploader
        files={files}
        onFilesChange={onFilesChange}
        slotProps={{
          item: {
            formatFileSizeInfo: (size) => `${size} bytes`,
            slotProps: { remove: { 'aria-label': 'Remove' } },
            onRemove,
          },
        }}
      />,
    );

    expect(screen.getByText(/10 bytes/)).toBeInTheDocument();
    expect(screen.getByText(/20 bytes/)).toBeInTheDocument();
    const buttons = screen.getAllByRole('button', { name: 'Remove' });
    expect(buttons).toHaveLength(2);
    fireEvent.click(buttons[1]);
    expect(onRemove).toHaveBeenCalledOnce();
    expect(onFilesChange).not.toHaveBeenCalled();
  });

  it('requests removal by item identity from a controlled list', () => {
    const first = { id: 'one', name: 'report.pdf' };
    const second = { id: 'two', name: 'report.pdf' };
    const onFilesChange = vi.fn();
    render(<FileUploader files={[first, second]} onFilesChange={onFilesChange} />);

    fireEvent.click(screen.getAllByRole('button', { name: 'Удалить report.pdf' })[0]);

    expect(onFilesChange).toHaveBeenCalledWith([second]);
    expect(screen.getAllByRole('listitem')).toHaveLength(2);
  });
});
