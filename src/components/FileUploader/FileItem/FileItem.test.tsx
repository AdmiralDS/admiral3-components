import {
  DocumentsDocOkOutline,
  DocumentsFileCSVOutline,
  DocumentsFilePDFOutline,
  DocumentsFileTXTOutline,
  DocumentsJpgOutline,
  DocumentsPDFOutline,
} from '@admiral-ds/admiral3-icons';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { FileItem } from './index';
import { TOOLTIP_DELAY } from '../../Tooltip';

afterEach(cleanup);

describe('FileItem', () => {
  it('includes the queue status in the preview name only while the file is queued', () => {
    const preview = (status: 'queue' | 'uploaded') => (
      <FileItem item={{ name: 'report.pdf', status }} onPreview={vi.fn()} />
    );
    const { rerender } = render(preview('queue'));
    expect(screen.getByRole('button')).toHaveAccessibleName(/report\.pdf.*В очереди/);

    rerender(preview('uploaded'));
    expect(screen.getByRole('button')).not.toHaveAccessibleName(/В очереди/);
    expect(screen.queryByText('В очереди')).toBeNull();
  });

  it('shows the custom icon on preview error and retries when the source changes', () => {
    const preview = (previewUrl: string) => (
      <FileItem
        item={{ name: 'photo.jpg', previewUrl }}
        formatFileTypeIcon={() => () => <DocumentsJpgOutline data-testid="photo-icon" />}
      />
    );
    const { container, rerender } = render(preview('/first.jpg'));
    fireEvent.error(container.querySelector('img')!);
    expect(screen.getByTestId('photo-icon')).toBeInTheDocument();
    expect(container.querySelector('img')).toBeNull();

    rerender(preview('/second.jpg'));
    expect(container.querySelector('img')).toHaveAttribute('src', '/second.jpg');
    expect(screen.queryByTestId('photo-icon')).toBeNull();
    rerender(preview('/first.jpg'));
    expect(container.querySelector('img')).toHaveAttribute('src', '/first.jpg');
  });

  it.each([
    ['photo', 'image/jpeg', true],
    ['.photo', 'image/png', true],
    ['.photo.png', '', true],
    ['photo', 'image/png; test=1', true],
    ['photo', 'image/webp', false],
    ['photo.webp', 'image/jpeg', false],
  ] as const)('chooses a thumbnail for %s with type %s', (name, type, showImage) => {
    const file = new File([], name, { type });
    const { container } = render(<FileItem item={{ name, file }} />);
    expect(Boolean(container.querySelector('img'))).toBe(showImage);
  });

  it('releases a broken local preview and retries a different file with the same name', () => {
    const revokeObjectURL = vi.fn();
    vi.stubGlobal(
      'URL',
      class extends URL {
        static createObjectURL = vi.fn().mockReturnValueOnce('blob:first').mockReturnValueOnce('blob:second');
        static revokeObjectURL = revokeObjectURL;
      },
    );
    try {
      const photo = () => (
        <FileItem item={{ name: 'photo.jpg', file: new File([], 'photo.jpg', { type: 'image/jpeg' }) }} />
      );
      const { container, rerender, unmount } = render(photo());
      const image = container.querySelector('img')!;
      expect(image).toHaveAttribute('src', 'blob:first');
      fireEvent.error(image);
      expect(revokeObjectURL).toHaveBeenCalledWith('blob:first');
      expect(
        container.querySelector('svg')?.isEqualNode(render(<DocumentsJpgOutline />).container.firstElementChild),
      ).toBe(true);

      rerender(photo());
      expect(container.querySelector('img')).toHaveAttribute('src', 'blob:second');
      unmount();
      expect(revokeObjectURL).toHaveBeenCalledWith('blob:second');
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it('updates the tooltip when the file name changes during hover', () => {
    vi.useFakeTimers();
    try {
      const name = 'Annual report.pdf';
      const { rerender } = render(<FileItem item={{ name }} />);
      const label = screen.getByText(name);
      Object.defineProperties(label, {
        clientWidth: { value: 100 },
        scrollWidth: { get: () => (label.textContent === name ? 150 : 100) },
      });

      fireEvent.mouseEnter(label);
      act(() => vi.advanceTimersByTime(TOOLTIP_DELAY));
      expect(screen.getByRole('tooltip')).toHaveTextContent(name);

      rerender(<FileItem item={{ name: 'a.pdf' }} />);
      expect(screen.queryByRole('tooltip')).toBeNull();
    } finally {
      vi.useRealTimers();
    }
  });

  it('lets each slot click handler override its file action', () => {
    const calls: string[] = [];
    render(
      <FileItem
        item={{ name: 'report.pdf' }}
        onPreview={() => calls.push('preview')}
        onDownload={() => calls.push('download')}
        onRemove={() => calls.push('remove')}
        slotProps={{
          preview: {
            'aria-label': 'Просмотр',
            onClick: (event) => calls.push(event.currentTarget.getAttribute('aria-label') ?? ''),
          },
          download: { className: 'download', onClick: () => calls.push('Скачать') },
          remove: { 'data-testid': 'remove', onClick: () => calls.push('Удалить') },
        }}
      />,
    );

    fireEvent.click(screen.getByRole('button', { name: 'Просмотр' }));
    const download = screen.getByRole('button', { name: 'Скачать report.pdf' });
    expect(download).toHaveClass('download');
    fireEvent.click(download);
    fireEvent.click(screen.getByTestId('remove'));
    expect(calls).toEqual(['Просмотр', 'Скачать', 'Удалить']);
  });

  it('disables only the selected action and skips its click handler', () => {
    const onDownload = vi.fn();
    const onRemove = vi.fn();
    const onClick = vi.fn();
    render(
      <FileItem
        item={{ name: 'report.pdf' }}
        onDownload={onDownload}
        onRemove={onRemove}
        slotProps={{ remove: { disabled: true, onClick } }}
      />,
    );

    const remove = screen.getByRole('button', { name: 'Удалить report.pdf' });
    expect(remove).toBeDisabled();
    fireEvent.click(remove);
    expect(onClick).not.toHaveBeenCalled();
    expect(onRemove).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole('button', { name: 'Скачать report.pdf' }));
    expect(onDownload).toHaveBeenCalledOnce();
  });

  it('exposes file progress and keeps the file actions independent', () => {
    const onPreview = vi.fn();
    const onRemove = vi.fn();
    render(
      <FileItem
        item={{ name: 'report.pdf', status: 'loading', progress: 42 }}
        onPreview={onPreview}
        onRemove={onRemove}
      />,
    );

    expect(screen.getByRole('progressbar', { name: 'Загрузка report.pdf' })).toHaveAttribute('value', '42');
    fireEvent.click(screen.getByRole('button', { name: 'Удалить report.pdf' }));
    expect(onRemove).toHaveBeenCalledOnce();
    expect(onPreview).not.toHaveBeenCalled();
  });

  it('updates the progress label on failure and respects a custom label', () => {
    const item = { name: 'report.pdf', progress: 42 };
    const failed = { ...item, status: 'error' } as const;
    const { rerender } = render(<FileItem item={{ ...item, status: 'loading' }} />);
    const progress = screen.getByRole('progressbar', { name: 'Загрузка report.pdf' });

    rerender(<FileItem item={failed} />);
    expect(progress).toHaveAccessibleName('Ошибка загрузки report.pdf');
    expect(progress).toHaveAttribute('value', '42');

    rerender(<FileItem item={failed} slotProps={{ progress: { 'aria-label': 'Загрузка прервана' } }} />);
    expect(progress).toHaveAccessibleName('Загрузка прервана');
  });

  it('uses a partial indicator while the upload progress is unknown', () => {
    render(
      <FileItem
        item={{ name: 'report.pdf', status: 'loading' }}
        slotProps={{ progress: { 'aria-label': 'Uploading report.pdf' } }}
      />,
    );

    const progress = screen.getByRole('progressbar', { name: 'Uploading report.pdf' });
    expect(progress).not.toHaveAttribute('value');
    expect(progress.parentElement).toHaveStyle('--file-item-progress-width: 40%');
  });

  it('uses the FileItem formatters with the normalized MIME type and size in bytes', () => {
    const file = new File([], 'report.pdf', { type: 'text/plain' });
    const formatFileSizeInfo = vi.fn(() => '0 B');
    const formatFileTypeInfo = vi.fn(() => 'PDF document');
    const formatFileTypeIcon = vi.fn(() => () => <DocumentsFilePDFOutline data-testid="custom-file-icon" />);

    render(
      <FileItem
        item={{ name: file.name, file, fileType: ' Application/PDF; version=1.7 ' }}
        formatFileSizeInfo={formatFileSizeInfo}
        formatFileTypeInfo={formatFileTypeInfo}
        formatFileTypeIcon={formatFileTypeIcon}
      />,
    );

    expect(formatFileSizeInfo).toHaveBeenCalledWith(0);
    expect(formatFileTypeInfo).toHaveBeenCalledWith('application/pdf');
    expect(formatFileTypeIcon).toHaveBeenCalledWith('application/pdf');
    expect(screen.getByText('PDF document • 0 B')).toBeInTheDocument();
    expect(screen.getByTestId('custom-file-icon')).toBeInTheDocument();
  });

  it.each([
    [999, '999 B'],
    [1_000, '1 KB'],
    [999_949, '999,9 KB'],
    [999_950, '1 MB'],
    [999_999, '1 MB'],
    [1_000_000, '1 MB'],
    [999_949_999, '999,9 MB'],
    [999_950_000, '1 GB'],
    [999_949_999_999, '999,9 GB'],
    [999_950_000_000, '1 TB'],
  ])('selects the unit after rounding %i bytes to one decimal place', (size, label) => {
    render(<FileItem item={{ name: 'report.pdf', size }} />);
    expect(screen.getByText(label)).toBeInTheDocument();
  });

  it.each([
    ['.env', '4 B'],
    ['.gitignore', '4 B'],
    ['.env.local', 'LOCAL • 4 B'],
    ['archive.tar.gz', 'GZ • 4 B'],
    ['report.', '4 B'],
  ])('only treats a non-leading dot as an extension separator in %s', (name, label) => {
    render(<FileItem dimension="l" item={{ name, size: 4 }} />);
    expect(screen.getByText(label)).toBeInTheDocument();
  });

  it('shows only the size in m, includes the MIME format in l and falls back to the extension without a size', () => {
    const file = new File(['test'], 'notes', { type: 'text/plain; charset=utf-8' });
    const item = { name: file.name, file };
    const { rerender } = render(<FileItem item={item} />);
    expect(screen.getByText('4 B')).toBeInTheDocument();

    rerender(<FileItem item={item} dimension="l" />);
    expect(screen.getByText('TXT • 4 B')).toBeInTheDocument();

    rerender(<FileItem item={{ name: 'empty.pdf', size: 0 }} />);
    expect(screen.getByText('0 B')).toBeInTheDocument();

    rerender(<FileItem item={{ name: 'report.pdf' }} />);
    expect(screen.getByText('PDF')).toBeInTheDocument();
  });
  it.each([
    ['diagram.VsDx', 'application/vnd.visio2013', 'VSDX'],
    ['template.vst', 'application/vnd.visio', 'VST'],
    ['diagram', 'application/vnd.visio2013', 'VISIO'],
    ['diagram.pdf', 'application/vnd.visio', 'VSD'],
    ['diagram.vsdx', 'application/pdf', 'PDF'],
  ])('uses the Visio extension only for matching file names and types: %s, %s', (name, fileType, label) => {
    render(<FileItem item={{ name, fileType }} />);
    expect(screen.getByText(label)).toBeInTheDocument();
  });

  it.each([
    [' Text/CSV; charset=utf-8 ', 'CSV'],
    ['image/png', 'PNG'],
    ['image/apng', 'APNG'],
    ['image/heic', 'HEIC'],
    ['image/heif', 'HEIF'],
    ['image/jxl', 'JXL'],
    ['text/rtf', 'RTF'],
    ['text/markdown', 'MD'],
    ['application/yaml', 'YAML'],
    ['application/x-yaml', 'YAML'],
    ['audio/x-wav', 'WAV'],
    ['audio/matroska', 'MKA'],
    ['video/avi', 'AVI'],
    ['video/matroska', 'MKV'],
    ['application/vnd.ms-excel.sheet.macroEnabled.12', 'XLSM'],
    ['application/octet-stream', 'FILE'],
    ['constructor', 'FILE'],
  ])('shows the default format for MIME type %s', (fileType, label) => {
    render(<FileItem item={{ name: 'report.pdf', fileType }} />);

    expect(screen.getByText(label)).toBeInTheDocument();
  });
  it.each([
    { name: 'report.pdf', fileType: ' Text/CSV; charset=utf-8 ', Icon: DocumentsFileCSVOutline },
    { name: 'notes.pdf', fileType: ' Text/Plain; charset=utf-8 ', Icon: DocumentsFileTXTOutline },
    { name: 'photo', fileType: 'image/webp', Icon: DocumentsJpgOutline },
    { name: 'photo.jxl', fileType: undefined, Icon: DocumentsJpgOutline },
    { name: 'photo.pdf', fileType: 'image/heif', Icon: DocumentsJpgOutline },
    { name: 'photo.heif', fileType: undefined, Icon: DocumentsJpgOutline },
    { name: 'photo.Jpeg', fileType: undefined, Icon: DocumentsJpgOutline },
    { name: 'photo.jfif', fileType: undefined, Icon: DocumentsJpgOutline },
    { name: 'drawing.svgz', fileType: undefined, Icon: DocumentsJpgOutline },
    { name: 'drawing.svgz', fileType: 'application/gzip', Icon: DocumentsDocOkOutline },
    { name: 'scan.tif', fileType: undefined, Icon: DocumentsJpgOutline },
    { name: 'scan.tif', fileType: 'application/pdf', Icon: DocumentsPDFOutline },
    { name: 'drawing.vsd', fileType: 'image/x-vsd', Icon: DocumentsDocOkOutline },
    { name: 'report.pdf', fileType: undefined, Icon: DocumentsPDFOutline },
    { name: 'report', fileType: 'application/octet-stream', Icon: DocumentsDocOkOutline },
  ])('chooses the default FileItem icon for $name with type $fileType', ({ name, fileType, Icon }) => {
    const expectedIcon = render(<Icon />).container.firstElementChild;
    const { container } = render(<FileItem item={{ name, fileType }} />);

    expect(container.querySelector('svg')?.isEqualNode(expectedIcon)).toBe(true);
  });
});
