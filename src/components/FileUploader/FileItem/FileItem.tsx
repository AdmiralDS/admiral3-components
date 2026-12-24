import { forwardRef, useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';

import { SystemDeleteOutline, SystemDownloadOutline } from '@admiral-ds/admiral3-icons';

// TODO: обновить порядок импортов после исправления конфига ESLint
import { formatFileType, formatSize, getFileTypeIcon } from './fileType';
import {
  ItemAction,
  ItemActions,
  ItemContent,
  ItemDetails,
  ItemError,
  ItemMeta,
  ItemName,
  ItemPreview,
  ItemProgress,
  ItemProgressClip,
  ItemThumbnail,
  StyledFileItem,
} from './style';
import type { FileItemProps } from './types';
import { useOverflow } from '../../../hooks/useOverflow';
import { HiddenText } from '../../_internal/HiddenText';
import { Tooltip, TOOLTIP_DELAY, useTooltip } from '../../Tooltip';
import { DEFAULT_FILE_UPLOAD_ERROR } from '../constants';
import { normalizeMimeType } from '../fileSelection';

// В размере l метрики Body 2 Short могут увеличить scrollHeight на 1 px в Chromium и Firefox,
// даже если имя файла целиком помещается по ширине.
const NAME_VERTICAL_TOLERANCE = 1;

function Thumbnail({
  format,
  file,
  previewUrl,
  icon,
}: {
  format: string;
  file?: File;
  previewUrl?: string;
  icon: ReactNode;
}) {
  const source = previewUrl || (['JPG', 'JPEG', 'PNG'].includes(format) ? file : undefined);
  const [failedSource, setFailedSource] = useState<string | File>();
  if (failedSource && failedSource !== source) setFailedSource(undefined);

  const preview = source === failedSource ? undefined : source;
  const imageRef = useRef<HTMLImageElement>(null);

  useEffect(() => {
    const image = imageRef.current;
    if (!preview || typeof preview === 'string' || !image) return;

    const url = URL.createObjectURL(preview);
    image.src = url;
    return () => URL.revokeObjectURL(url);
  }, [preview]);

  return (
    <ItemThumbnail aria-hidden>
      {preview ? (
        <img ref={imageRef} src={previewUrl || undefined} alt="" onError={() => setFailedSource(preview)} />
      ) : (
        icon
      )}
    </ItemThumbnail>
  );
}

/** Строка файла с независимыми действиями просмотра, скачивания и удаления. */
export const FileItem = forwardRef<HTMLDivElement, FileItemProps>(
  (
    {
      item,
      dimension = 'm',
      formatFileSizeInfo = formatSize,
      formatFileTypeInfo,
      formatFileTypeIcon,
      slotProps,
      onPreview,
      onDownload,
      onRemove,
      ...props
    },
    ref,
  ) => {
    const {
      name,
      file,
      fileType = file?.type ?? '',
      size = file?.size,
      status = 'uploaded',
      progress,
      errorMessage,
      previewUrl,
      showThumbnail = true,
    } = item;
    const dotIndex = name.lastIndexOf('.');
    const extension = dotIndex > 0 ? name.slice(dotIndex + 1).toUpperCase() : '';
    const mimeType = normalizeMimeType(fileType);
    const format = mimeType ? formatFileType(mimeType, extension) : extension;
    const typeLabel = formatFileTypeInfo?.(mimeType) ?? (dimension === 'l' || size === undefined ? format : '');
    const sizeLabel = size === undefined ? undefined : formatFileSizeInfo(size);
    const metadata = [typeLabel, sizeLabel].filter(Boolean).join(' • ');
    const Icon = formatFileTypeIcon?.(mimeType) ?? getFileTypeIcon(mimeType, format, extension);
    const actionDimension = dimension === 'l' ? 'm' : 's';
    const { isVisible, triggerProps, tooltipProps } = useTooltip<HTMLSpanElement>({ delay: TOOLTIP_DELAY });
    const nameElement = tooltipProps.targetElement as HTMLSpanElement | null;
    const nameOverflows = useOverflow(nameElement, nameElement, {
      observe: isVisible,
      measurementKey: name,
      verticalTolerance: NAME_VERTICAL_TOLERANCE,
    });

    const content = (
      <>
        {showThumbnail && (
          <Thumbnail format={extension || format} file={file} previewUrl={previewUrl} icon={<Icon />} />
        )}
        <ItemDetails>
          <ItemName ref={triggerProps.ref}>{name}</ItemName>
          {metadata && <ItemMeta>{metadata}</ItemMeta>}
          {status === 'queue' && <HiddenText>В очереди</HiddenText>}
        </ItemDetails>
      </>
    );

    return (
      <StyledFileItem {...props} ref={ref}>
        <ItemContent $dimension={dimension} data-dimension={dimension} data-status={status}>
          {onPreview ? (
            <ItemPreview type="button" onClick={onPreview} {...slotProps?.preview} data-file-preview>
              {content}
            </ItemPreview>
          ) : (
            content
          )}
          {(onDownload || onRemove) && (
            <ItemActions>
              {onDownload && (
                <ItemAction
                  dimension={actionDimension}
                  colorMode="neutral"
                  aria-label={`Скачать ${name}`}
                  onClick={onDownload}
                  {...slotProps?.download}
                >
                  <SystemDownloadOutline aria-hidden />
                </ItemAction>
              )}
              {onRemove && (
                <ItemAction
                  dimension={actionDimension}
                  colorMode="neutral"
                  aria-label={`Удалить ${name}`}
                  onClick={onRemove}
                  {...slotProps?.remove}
                >
                  <SystemDeleteOutline aria-hidden />
                </ItemAction>
              )}
            </ItemActions>
          )}
          {(status === 'loading' || (status === 'error' && progress !== undefined)) && (
            <ItemProgressClip $value={progress} $error={status === 'error'}>
              <ItemProgress
                value={progress}
                max={100}
                aria-label={status === 'error' ? `Ошибка загрузки ${name}` : `Загрузка ${name}`}
                {...slotProps?.progress}
              />
            </ItemProgressClip>
          )}
        </ItemContent>
        {status === 'error' && <ItemError>{errorMessage || DEFAULT_FILE_UPLOAD_ERROR}</ItemError>}
        {isVisible && nameOverflows && <Tooltip {...tooltipProps}>{name}</Tooltip>}
      </StyledFileItem>
    );
  },
);

FileItem.displayName = 'FileItem';
