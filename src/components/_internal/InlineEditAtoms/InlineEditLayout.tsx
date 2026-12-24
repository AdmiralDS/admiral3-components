import { forwardRef, type MouseEvent, type PointerEvent, useMemo } from 'react';

import { ServiceSentOutline, ServiceCloseOutline, SystemEditSolid } from '@admiral-ds/admiral3-icons';

import { INLINE_EDIT_DIMENSION_PARAMETERS } from './constants';
import {
  InlineEditActionButton,
  InlineEditContainer,
  InlineEditDescription,
  InlineEditEditButton,
  InlineEditField,
  InlineEditLabel,
  InlineEditPreview,
  InlineEditRow,
} from './style';
import type { InlineEditLayoutProps } from './types';
import { hasSlotContent } from '../../../utils/hasSlotContent';
import { refSetter } from '../../../utils/refSetter';

export const InlineEditLayout = forwardRef<HTMLDivElement, InlineEditLayoutProps>(
  (
    {
      baseId,
      controlId,
      descriptionId,
      dimension = 'm',
      bold = false,
      label,
      description,
      status,
      disabled,
      readOnly,
      editWidth = '100%',
      cssMixin,
      onKeyDown,
      slotProps,
      multiline = false,
      placeholder,
      session,
      children,
      ...containerAttributes
    },
    ref,
  ) => {
    const {
      cssMixin: editButtonCss,
      ref: slotEditButtonRef,
      id: editButtonId = baseId,
      ...editButtonSlot
    } = slotProps?.editButton ?? {};
    const { cssMixin: saveButtonCss, ...saveButtonSlot } = slotProps?.saveButton ?? {};
    const { cssMixin: cancelButtonCss, ...cancelButtonSlot } = slotProps?.cancelButton ?? {};
    const { containerRef, controlRef, editButtonRef, isEditing, committedValue, begin, save, cancel, handleKeyDown } =
      session;
    const mergedContainerRef = useMemo(() => refSetter(containerRef, ref), [containerRef, ref]);
    const mergedEditButtonRef = useMemo(
      () => refSetter(editButtonRef, slotEditButtonRef),
      [editButtonRef, slotEditButtonRef],
    );
    const hasLabel = hasSlotContent(label);
    const canEdit = !disabled && !readOnly;
    const previewValue = committedValue || placeholder || (canEdit ? 'Редактировать' : '');
    const fieldDimension = dimension === 'xl' ? 'l' : dimension;
    const iconSize = INLINE_EDIT_DIMENSION_PARAMETERS[fieldDimension].iconSize;
    const editButtonDimension = fieldDimension === 'l' ? 'm' : fieldDimension;

    const handleActionMouseDown = (event: MouseEvent<HTMLButtonElement>) => {
      // Удерживаем фокус до click, чтобы браузер не сбросил прокрутку длинного текста.
      if (event.button === 0 && controlRef.current?.matches(':focus')) {
        event.preventDefault();
      }
    };

    const handleSavePointerDownCapture = (event: PointerEvent<HTMLButtonElement>) => {
      // Отключённая кнопка пропускает mousedown, поэтому удерживаем фокус на фазе capture.
      if (
        event.pointerType === 'mouse' &&
        event.button === 0 &&
        event.currentTarget.disabled &&
        controlRef.current?.matches(':focus')
      ) {
        event.preventDefault();
      }
    };

    const handleSaveClick = (event: MouseEvent<HTMLButtonElement>) => {
      // При detail === 0 (клавиатура или программный click) возвращаем фокус на карандаш.
      // После клика мышью фокус перейдёт на карандаш по следующему Tab.
      save(event.detail === 0);
    };

    const handleCancelClick = () => {
      cancel();
    };

    const sharedActionButtonProps = {
      type: 'button',
      appearance: 'flat',
      colorMode: 'neutral',
      dimension: fieldDimension,
      square: true,
      onMouseDown: handleActionMouseDown,
    } as const;

    return (
      <InlineEditContainer
        data-dimension={dimension}
        data-editing={isEditing ? '' : undefined}
        onKeyDown={(event) => {
          onKeyDown?.(event);
          if (isEditing) handleKeyDown(event);
        }}
        ref={mergedContainerRef}
        $cssMixin={cssMixin}
        $dimension={dimension}
        $editing={isEditing}
        $editWidth={editWidth}
        {...containerAttributes}
      >
        {hasLabel && (
          <InlineEditLabel htmlFor={isEditing ? controlId : canEdit ? editButtonId : undefined} $dimension={dimension}>
            {label}
          </InlineEditLabel>
        )}
        {isEditing ? (
          <InlineEditRow>
            <InlineEditField>{children}</InlineEditField>
            <InlineEditActionButton
              {...sharedActionButtonProps}
              onPointerDownCapture={handleSavePointerDownCapture}
              disabled={status === 'error'}
              aria-label="Сохранить"
              onClick={handleSaveClick}
              children={<ServiceSentOutline width={iconSize} height={iconSize} aria-hidden />}
              $cssMixin={saveButtonCss}
              {...saveButtonSlot}
            />
            <InlineEditActionButton
              {...sharedActionButtonProps}
              aria-label="Отменить"
              onClick={handleCancelClick}
              children={<ServiceCloseOutline width={iconSize} height={iconSize} aria-hidden />}
              $cssMixin={cancelButtonCss}
              {...cancelButtonSlot}
            />
          </InlineEditRow>
        ) : (
          <InlineEditPreview $dimension={dimension} $bold={bold} $multiline={multiline} $editable={canEdit}>
            <span onClick={canEdit ? begin : undefined}>{previewValue}</span>
            {canEdit && (
              <InlineEditEditButton
                id={editButtonId}
                ref={mergedEditButtonRef}
                type="button"
                colorMode="neutral"
                dimension={editButtonDimension}
                tabIndex={0}
                $dimension={dimension}
                aria-label="Редактировать"
                onClick={begin}
                children={<SystemEditSolid aria-hidden />}
                $cssMixin={editButtonCss}
                {...editButtonSlot}
              />
            )}
          </InlineEditPreview>
        )}
        {isEditing && hasSlotContent(description) && (
          <InlineEditDescription id={descriptionId} $dimension={dimension} $status={status}>
            {description}
          </InlineEditDescription>
        )}
      </InlineEditContainer>
    );
  },
);

InlineEditLayout.displayName = 'InlineEditLayout';
