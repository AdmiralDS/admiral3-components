import { type ChangeEvent, forwardRef, useId, useMemo } from 'react';

import { StyledTextArea } from './style';
import type { InlineEditAreaProps } from './types';
import { hasSlotContent } from '../../utils/hasSlotContent';
import { refSetter } from '../../utils/refSetter';
import { InlineEditLayout } from '../_internal/InlineEditAtoms/InlineEditLayout';
import { useInlineEdit } from '../_internal/InlineEditAtoms/useInlineEdit';

/** Многострочный inline-редактор. Enter добавляет строку; Ctrl/Cmd+Enter сохраняет. */
export const InlineEditArea = forwardRef<HTMLDivElement, InlineEditAreaProps>(
  (
    {
      dimension = 'm',
      bold = false,
      value,
      defaultValue,
      defaultEditing,
      onSave,
      onCancel,
      onEdit,
      label,
      description,
      status,
      blurBehavior,
      invalidBlurBehavior,
      disabled = false,
      readOnly = false,
      editWidth,
      cssMixin,
      controlRef,
      slotProps,
      autoComplete,
      maxLength,
      minLength,
      required,
      onChange,
      placeholder,
      minRows = slotProps?.control?.rows ?? 1,
      maxRows,
      ...containerAttributes
    },
    ref,
  ) => {
    const baseId = useId();
    const {
      cssMixin: controlCss,
      ref: slotControlRef,
      id: controlId = baseId,
      status: effectiveStatus,
      ...controlSlot
    } = { status, ...slotProps?.control };
    const descriptionId = `${baseId}-description`;
    const session = useInlineEdit<HTMLTextAreaElement>({
      value,
      defaultValue,
      defaultEditing,
      disabled,
      readOnly,
      status: effectiveStatus,
      blurBehavior,
      invalidBlurBehavior,
      onSave,
      onCancel,
      onEdit,
      multiline: true,
    });
    const mergedControlRef = useMemo(
      () => refSetter(session.controlRef, controlRef, slotControlRef),
      [session.controlRef, controlRef, slotControlRef],
    );

    const handleChange = (event: ChangeEvent<HTMLTextAreaElement>) => {
      session.setDraft(event.currentTarget.value);
      onChange?.(event);
    };

    return (
      <InlineEditLayout
        baseId={baseId}
        controlId={controlId}
        descriptionId={descriptionId}
        dimension={dimension}
        bold={bold}
        label={label}
        description={description}
        status={effectiveStatus}
        disabled={disabled}
        readOnly={readOnly}
        editWidth={editWidth}
        cssMixin={cssMixin}
        ref={ref}
        slotProps={slotProps}
        placeholder={placeholder}
        multiline={true}
        session={session}
        {...containerAttributes}
      >
        {session.isEditing && (
          <StyledTextArea
            $dimension={dimension}
            $bold={bold}
            id={controlId}
            ref={mergedControlRef}
            dimension={dimension === 'xl' ? 'l' : dimension}
            status={effectiveStatus}
            disabled={disabled}
            readOnly={readOnly}
            autoComplete={autoComplete}
            maxLength={maxLength}
            minLength={minLength}
            required={required}
            placeholder={placeholder}
            value={session.draft}
            aria-label={!hasSlotContent(label) && !controlSlot['aria-labelledby'] ? 'Редактируемый текст' : undefined}
            aria-describedby={hasSlotContent(description) ? descriptionId : undefined}
            rows={1}
            minRows={minRows}
            maxRows={maxRows}
            autoHeight
            onChange={handleChange}
            $cssMixin={controlCss}
            {...controlSlot}
            // Начальный фокус выставляет сессия редактирования.
            autoFocus={false}
          />
        )}
      </InlineEditLayout>
    );
  },
);

InlineEditArea.displayName = 'InlineEditArea';
