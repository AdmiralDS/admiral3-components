import { forwardRef, useCallback, useContext, useId, useMemo, useRef, useState } from 'react';
import type { DragEvent } from 'react';

import { SystemAttachFileOutline } from '@admiral-ds/admiral3-icons';

import { DEFAULT_DROP_AREA_TEXT } from './constants';
import { acceptsFile, parseAccept, setInputFiles } from '../fileSelection';
import { FileInputRoot, NativeFileInput } from './style';
import type { FileInputProps } from './types';
import { refSetter } from '../../../utils/refSetter';
import { FormItemContext } from '../../_internal/FormItemContext';

/** Нативное файловое поле с зоной перетаскивания или пользовательской кнопкой. */
export const FileInput = forwardRef<HTMLInputElement, FileInputProps>(
  (
    {
      dropAreaText = DEFAULT_DROP_AREA_TEXT,
      renderCustomFileInput,
      id,
      accept,
      multiple = true,
      required: requiredProp,
      disabled: disabledProp,
      'aria-invalid': ariaInvalid,
      ...props
    },
    ref,
  ) => {
    const inputRef = useRef<HTMLInputElement>(null);
    const inputRefCallback = useMemo(() => refSetter(ref, inputRef), [ref]);
    const acceptedTypes = useMemo(() => parseAccept(accept), [accept]);
    const formItem = useContext(FormItemContext);
    const disabled = formItem?.disabled ?? disabledProp ?? false;
    const required = formItem?.required ?? requiredProp;
    const generatedId = useId();
    const inputId = id ?? generatedId;
    const hasCustomFileInput = Boolean(renderCustomFileInput);
    const [dragOver, setDragOver] = useState(false);
    const openFileDialog = useCallback(() => inputRef.current?.click(), []);

    const handleDragOver = (event: DragEvent) => {
      if (!event.dataTransfer.types.includes('Files')) return;

      event.preventDefault();
      const canDrop = !inputRef.current?.matches(':disabled');
      event.dataTransfer.dropEffect = canDrop ? 'copy' : 'none';
      setDragOver(canDrop);
    };

    const handleDrop = (event: DragEvent) => {
      if (!event.dataTransfer.types.includes('Files')) return;

      event.preventDefault();
      setDragOver(false);
      const input = inputRef.current;
      const { files } = event.dataTransfer;
      if (!input || input.matches(':disabled') || files.length === 0) return;

      const acceptedFiles = Array.from(files).filter((file) => acceptsFile(file, acceptedTypes));
      if (acceptedFiles.length === 0) return;

      setInputFiles(input, multiple ? acceptedFiles : acceptedFiles.slice(0, 1));
      input.dispatchEvent(new Event('change', { bubbles: true }));
    };

    // eslint-disable-next-line react-hooks/refs -- openFileDialog читает ref только при активации кнопки.
    const customFileInput = renderCustomFileInput?.({ openFileDialog, disabled });

    const invalid = ariaInvalid ?? (formItem?.status === 'error' || undefined);

    const input = (
      <NativeFileInput
        ref={inputRefCallback}
        id={inputId}
        type="file"
        accept={accept}
        multiple={multiple}
        disabled={disabled}
        required={required}
        tabIndex={hasCustomFileInput ? -1 : undefined}
        aria-invalid={invalid}
        $customFileInput={hasCustomFileInput}
        {...props}
      />
    );

    return (
      <FileInputRoot
        $customFileInput={hasCustomFileInput}
        $dragOver={dragOver && !disabled}
        onDragOver={hasCustomFileInput ? undefined : handleDragOver}
        onDragLeave={hasCustomFileInput ? undefined : () => setDragOver(false)}
        onDrop={hasCustomFileInput ? undefined : handleDrop}
      >
        {hasCustomFileInput ? (
          customFileInput
        ) : (
          <>
            <SystemAttachFileOutline aria-hidden />
            <label htmlFor={inputId}>{dropAreaText}</label>
          </>
        )}
        {input}
      </FileInputRoot>
    );
  },
);

FileInput.displayName = 'FileInput';
