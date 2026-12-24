import { forwardRef, useContext, useId, useLayoutEffect, useMemo, useRef, useState } from 'react';
import type { ChangeEvent } from 'react';

import { defaultValidateFiles } from './defaultValidateFiles';
import { FileInput } from './FileInput';
import { FileItem } from './FileItem';
import { FileItemList } from './FileItemList';
import { setInputFiles } from './fileSelection';
import { StyledFileUploader } from './style';
import type { FileUploaderItem, FileUploaderProps } from './types';
import { useFormReset } from '../../hooks/useFormReset';
import { refSetter } from '../../utils/refSetter';
import { getTabbableElements } from '../../utils/tabbableElements';
import { FormItemContext } from '../_internal/FormItemContext';

function localFiles(items: readonly FileUploaderItem[]) {
  return items.flatMap(({ file }) => (file ? [file] : []));
}

function focusAfterRemoval(index: number, list: HTMLUListElement | null, input: HTMLInputElement) {
  if (!list) {
    if (input.parentElement) getTabbableElements(input.parentElement)[0]?.focus();
    return;
  }

  const item = list.children[index] ?? list.lastElementChild;
  const row = item?.firstElementChild;
  if (!(row instanceof HTMLElement)) return;
  const preview = getTabbableElements(row).find((element) => element.hasAttribute('data-file-preview'));
  (preview ?? row).focus();
}

/** Готовая композиция выбора и отображения файлов. Список можно передать из приложения. */
export const FileUploader = forwardRef<HTMLInputElement, FileUploaderProps>(
  (
    {
      files: controlledFiles,
      validateFiles = defaultValidateFiles,
      required: requiredProp,
      onChange,
      onFilesChange,
      slotProps,
      twoColumns,
      removable = true,
      onFilePreview,
      onFileDownload,
      multiple = true,
      ...inputProps
    },
    ref,
  ) => {
    const id = useId();
    const nextId = useRef(0);
    const inputRef = useRef<HTMLInputElement>(null);
    const listRef = useRef<HTMLUListElement>(null);
    const pendingRemoval = useRef<{ id: string; index: number } | null>(null);
    const inputRefCallback = useMemo(() => refSetter(ref, inputRef), [ref]);
    const [localItems, setLocalItems] = useState<FileUploaderItem[]>([]);
    const itemProps = slotProps?.item;
    const dimension = itemProps?.dimension ?? 'm';
    const preview = itemProps?.slotProps?.preview;
    const onPreview = itemProps && 'onPreview' in itemProps ? itemProps.onPreview : onFilePreview;
    const focusRow = !onPreview || preview?.disabled || preview?.hidden || (preview?.tabIndex ?? 0) < 0;
    const files = controlledFiles ?? localItems;
    const { form } = inputProps;
    const formItem = useContext(FormItemContext);
    const required = formItem?.required ?? requiredProp ?? false;
    const validationMessage = validateFiles(files, required);
    // Предзагруженные строки могут удовлетворять required при пустом input.files.
    const nativeRequired = required && !files.length && Boolean(validationMessage);
    const inputContext = formItem && { ...formItem, required: nativeRequired };

    function syncInput(items: readonly FileUploaderItem[]) {
      const input = inputRef.current;
      if (input) setInputFiles(input, localFiles(items));
    }

    useLayoutEffect(() => {
      if (controlledFiles !== undefined) syncInput(controlledFiles);
    }, [controlledFiles]);

    useLayoutEffect(() => {
      inputRef.current?.setCustomValidity(validationMessage);
    }, [validationMessage]);

    function updateFiles(nextFiles: FileUploaderItem[]) {
      syncInput(controlledFiles ?? nextFiles);
      if (controlledFiles === undefined) setLocalItems(nextFiles);
      onFilesChange?.(nextFiles);
    }

    useFormReset(inputRef, form, () => {
      if (controlledFiles !== undefined) {
        // После нативного сброса восстанавливаем input.files из списка приложения.
        syncInput(controlledFiles);
        return;
      }
      setLocalItems([]);
    });

    const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
      const selectedFiles = Array.from(event.currentTarget.files ?? []);
      onChange?.(event);

      if (!selectedFiles.length) {
        syncInput(files);
        return;
      }

      const added = selectedFiles.map((file) => {
        nextId.current += 1;
        return { id: `${id}-${nextId.current}`, file, name: file.name };
      });
      updateFiles(multiple ? [...files, ...added] : added);
    };

    useLayoutEffect(() => {
      const pending = pendingRemoval.current;
      const input = inputRef.current;
      if (!pending || !input) return;

      // В управляемом режиме приложение может отложить или отменить удаление.
      if (files.some((item) => item.id === pending.id)) return;
      pendingRemoval.current = null;
      const doc = input.ownerDocument;
      if (doc.activeElement === doc.body) focusAfterRemoval(pending.index, listRef.current, input);
    }, [files]);

    function removeFile(itemId: string, index: number) {
      const row = listRef.current?.children[index];
      pendingRemoval.current = row?.contains(row.ownerDocument.activeElement) ? { id: itemId, index } : null;
      updateFiles(files.filter(({ id }) => id !== itemId));
    }

    return (
      <StyledFileUploader $dimension={dimension} {...slotProps?.container}>
        <FormItemContext.Provider value={inputContext}>
          <FileInput
            aria-required={required || undefined}
            required={nativeRequired}
            multiple={multiple}
            ref={inputRefCallback}
            onChange={handleChange}
            {...inputProps}
          />
        </FormItemContext.Provider>
        {files.length > 0 && (
          <FileItemList {...slotProps?.list} ref={listRef} dimension={dimension} twoColumns={twoColumns}>
            {files.map((item, index) => (
              <FileItem
                key={item.id}
                tabIndex={focusRow ? 0 : -1}
                role={focusRow ? 'group' : undefined}
                aria-label={focusRow ? item.name : undefined}
                item={item}
                onPreview={onFilePreview && (() => onFilePreview(item))}
                onDownload={onFileDownload && (() => onFileDownload(item))}
                onRemove={removable ? () => removeFile(item.id, index) : undefined}
                {...itemProps}
              />
            ))}
          </FileItemList>
        )}
      </StyledFileUploader>
    );
  },
);

FileUploader.displayName = 'FileUploader';
