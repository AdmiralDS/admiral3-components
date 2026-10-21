import { useCallback, useEffect, useRef, useState } from 'react';
import type { PointerEvent as ReactPointerEvent, ReactNode } from 'react';

import styled from 'styled-components';

import { Button, Hint, useHint } from '@admiral-ds/admiral3-components';

import { FloatingPortalProvider } from '../../src/components/_internal/FloatingPortal';

type DialogPhase = 'closed' | 'open';

type EventLogEntry = {
  id: number;
  dialogId: string;
  event: string;
  openProp: boolean;
  nativeOpen: boolean;
  phase: DialogPhase;
  activeElement: string;
  oldState?: string;
  newState?: string;
};

type AddLogEntry = (entry: Omit<EventLogEntry, 'id'>) => void;

type SpikeDialogProps = {
  children: ReactNode;
  closeOnEscapeKeyDown: boolean;
  closeOnOutsideClick: boolean;
  dialogId: string;
  nested?: boolean;
  placeFloatingInsideDialog: boolean;
  onOpenChange: (open: boolean) => void;
  open: boolean;
  title: string;
  addLogEntry: AddLogEntry;
};

const Stand = styled.div`
  display: grid;
  width: min(100%, 1120px);
  gap: 20px;
  padding: 16px;
`;

const Panel = styled.section`
  display: grid;
  gap: 12px;
  padding: 16px;
  border: 1px solid var(--admiral-color-neutral-stroke-subtle-rest);
  border-radius: var(--admiral-radius-by-base-4-large);
`;

const Controls = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  align-items: center;
`;

const CheckboxLabel = styled.label`
  display: inline-flex;
  gap: 6px;
  align-items: center;
`;

const NativeDialog = styled.dialog<{ $nested: boolean }>`
  width: min(592px, calc(100vw - 32px));
  max-height: 90dvh;
  margin: auto;
  padding: 0;
  color: var(--admiral-color-neutral-text-1-rest);
  background: var(--admiral-color-neutral-base-1-rest);
  border: 0;
  border-radius: var(--admiral-radius-by-base-4-large);
  box-shadow:
    0 8px 16px rgb(0 0 0 / 14%),
    0 0 2px rgb(0 0 0 / 12%);

  &::backdrop {
    background: ${({ $nested }) => ($nested ? 'transparent' : 'rgb(0 0 0 / 56%)')};
  }
`;

const DialogSurface = styled.div`
  display: grid;
  max-height: 90dvh;
  gap: 16px;
  padding: 24px;
  overflow: auto;
`;

const FloatingPortalHost = styled.div`
  position: static;
`;

const DialogHeader = styled.header`
  display: flex;
  gap: 16px;
  align-items: center;
  justify-content: space-between;

  h2 {
    margin: 0;
  }
`;

const DialogActions = styled.footer`
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  justify-content: flex-end;
`;

const FormGrid = styled.div`
  display: grid;
  gap: 12px;

  label {
    display: grid;
    gap: 4px;
  }

  input,
  select {
    min-height: 36px;
  }
`;

const EventLog = styled.ol`
  display: grid;
  max-height: 320px;
  gap: 6px;
  margin: 0;
  padding: 12px 12px 12px 36px;
  overflow: auto;
  color: var(--admiral-color-neutral-text-1-rest);
  background: var(--admiral-color-neutral-base-2-rest);
  border-radius: var(--admiral-radius-by-base-4-medium);
  font-family: monospace;
  font-size: 12px;
`;

const EmptyLog = styled.p`
  margin: 0;
  color: var(--admiral-color-neutral-text-2-rest);
`;

const describeElement = (element: Element | null) => {
  if (!element) return 'null';

  const id = element.id ? `#${element.id}` : '';
  const testId = element.getAttribute('data-testid');
  return `${element.tagName.toLowerCase()}${id}${testId ? `[data-testid="${testId}"]` : ''}`;
};

const DialogEventLog = ({ entries }: { entries: EventLogEntry[] }) => {
  if (entries.length === 0) return <EmptyLog>Событий пока нет.</EmptyLog>;

  return (
    <EventLog aria-label="Журнал событий dialog" data-testid="dialog-event-log">
      {entries.map((entry) => (
        <li key={entry.id}>
          [{entry.dialogId}] {entry.event}; prop={String(entry.openProp)}; native={String(entry.nativeOpen)}; phase=
          {entry.phase}; focus={entry.activeElement}
          {entry.oldState || entry.newState ? `; ${entry.oldState ?? '?'}→${entry.newState ?? '?'}` : ''}
        </li>
      ))}
    </EventLog>
  );
};

const HintExperiment = ({ dialogId }: { dialogId: string }) => {
  const hint = useHint<HTMLButtonElement>({ triggerMode: 'click' });
  const [activationCount, setActivationCount] = useState(0);

  return (
    <Panel>
      <strong>Hint portal experiment</strong>
      <Controls>
        <Button {...hint.triggerProps} data-testid={`${dialogId}-hint-trigger`}>
          Открыть Hint
        </Button>
        {hint.isVisible ? (
          <Hint {...hint.hintProps} data-testid={`${dialogId}-hint`} hintPosition="bottom">
            <p>Интерактивный Hint через общий FloatingPortal.</p>
            <Button data-testid={`${dialogId}-hint-action`} onClick={() => setActivationCount((count) => count + 1)}>
              Действие внутри Hint
            </Button>
          </Hint>
        ) : null}
      </Controls>
      <output data-testid={`${dialogId}-hint-activation-count`}>Срабатываний: {activationCount}</output>
    </Panel>
  );
};

const SpikeDialog = ({
  addLogEntry,
  children,
  closeOnEscapeKeyDown,
  closeOnOutsideClick,
  dialogId,
  nested = false,
  onOpenChange,
  open,
  placeFloatingInsideDialog,
  title,
}: SpikeDialogProps) => {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [floatingPortalHost, setFloatingPortalHost] = useState<HTMLDivElement | null>(null);

  const logEvent = useCallback(
    (eventName: string, event?: Event) => {
      const dialog = dialogRef.current;
      const toggleEvent = event as ToggleEvent | undefined;

      addLogEntry({
        activeElement: describeElement(document.activeElement),
        dialogId,
        event: eventName,
        nativeOpen: dialog?.open ?? false,
        newState: toggleEvent?.newState,
        oldState: toggleEvent?.oldState,
        openProp: open,
        phase: open ? 'open' : 'closed',
      });
    },
    [addLogEntry, dialogId, open],
  );

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const handleBeforeToggle = (event: Event) => logEvent('beforetoggle', event);
    const handleToggle = (event: Event) => logEvent('toggle', event);
    const handleClose = (event: Event) => logEvent('close', event);
    const handleCancel = (event: Event) => {
      logEvent('cancel', event);
      event.preventDefault();

      if (closeOnEscapeKeyDown) {
        onOpenChange(false);
      }
    };

    dialog.addEventListener('beforetoggle', handleBeforeToggle);
    dialog.addEventListener('toggle', handleToggle);
    dialog.addEventListener('close', handleClose);
    dialog.addEventListener('cancel', handleCancel);

    return () => {
      dialog.removeEventListener('beforetoggle', handleBeforeToggle);
      dialog.removeEventListener('toggle', handleToggle);
      dialog.removeEventListener('close', handleClose);
      dialog.removeEventListener('cancel', handleCancel);
    };
  }, [closeOnEscapeKeyDown, logEvent, onOpenChange]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open && !dialog.open) {
      dialog.showModal();
      logEvent('showModal() returned');
    } else if (!open && dialog.open) {
      dialog.close();
      logEvent('close() returned');
    }
  }, [logEvent, open]);

  const handleDialogPointerDown = (event: ReactPointerEvent<HTMLDialogElement>) => {
    if (!closeOnOutsideClick || event.target !== event.currentTarget) return;

    const rect = event.currentTarget.getBoundingClientRect();
    const isOutsideSurface =
      event.clientX < rect.left ||
      event.clientX > rect.right ||
      event.clientY < rect.top ||
      event.clientY > rect.bottom;

    if (isOutsideSurface) {
      logEvent('outside pointerdown', event.nativeEvent);
      onOpenChange(false);
    }
  };

  const surface = (
    <DialogSurface>
      <DialogHeader>
        <h2 id={`${dialogId}-title`}>{title}</h2>
        <Button aria-label={`Закрыть ${title}`} onClick={() => onOpenChange(false)}>
          Закрыть
        </Button>
      </DialogHeader>
      {children}
    </DialogSurface>
  );

  return (
    <NativeDialog
      $nested={nested}
      aria-labelledby={`${dialogId}-title`}
      data-dialog-id={dialogId}
      data-testid={`${dialogId}-dialog`}
      onPointerDown={handleDialogPointerDown}
      ref={dialogRef}
    >
      {placeFloatingInsideDialog ? (
        <FloatingPortalProvider container={floatingPortalHost}>{surface}</FloatingPortalProvider>
      ) : (
        surface
      )}
      <FloatingPortalHost data-testid={`${dialogId}-floating-portal-host`} ref={setFloatingPortalHost} />
    </NativeDialog>
  );
};

export const ModalDialogSpike = () => {
  const [parentOpen, setParentOpen] = useState(false);
  const [childOpen, setChildOpen] = useState(false);
  const [closeOnEscapeKeyDown, setCloseOnEscapeKeyDown] = useState(true);
  const [closeOnOutsideClick, setCloseOnOutsideClick] = useState(true);
  const [longContent, setLongContent] = useState(false);
  const [placeFloatingInsideDialog, setPlaceFloatingInsideDialog] = useState(true);
  const [entries, setEntries] = useState<EventLogEntry[]>([]);
  const nextLogId = useRef(0);

  const addLogEntry = useCallback<AddLogEntry>((entry) => {
    nextLogId.current += 1;
    setEntries((current) => [...current.slice(-39), { ...entry, id: nextLogId.current }]);
  }, []);

  const openParent = () => {
    setParentOpen(true);
  };

  const setParentOpenSafely = (nextOpen: boolean) => {
    if (nextOpen || !childOpen) setParentOpen(nextOpen);
  };

  return (
    <Stand>
      <Panel>
        <h2>Native dialog technical spike</h2>
        <p>Изолированный стенд для наблюдения нативного lifecycle. Это не публичная реализация компонента Modal.</p>
        <Controls>
          <Button data-testid="parent-open-trigger" onClick={openParent}>
            Открыть родительский dialog
          </Button>
          <Button onClick={() => setEntries([])}>Очистить журнал</Button>
        </Controls>
        <Controls>
          <CheckboxLabel>
            <input
              checked={closeOnEscapeKeyDown}
              onChange={(event) => setCloseOnEscapeKeyDown(event.currentTarget.checked)}
              type="checkbox"
            />
            closeOnEscapeKeyDown
          </CheckboxLabel>
          <CheckboxLabel>
            <input
              checked={closeOnOutsideClick}
              onChange={(event) => setCloseOnOutsideClick(event.currentTarget.checked)}
              type="checkbox"
            />
            closeOnOutsideClick
          </CheckboxLabel>
          <CheckboxLabel>
            <input
              checked={longContent}
              onChange={(event) => setLongContent(event.currentTarget.checked)}
              type="checkbox"
            />
            Длинный контент
          </CheckboxLabel>
          <CheckboxLabel>
            <input
              checked={placeFloatingInsideDialog}
              onChange={(event) => setPlaceFloatingInsideDialog(event.currentTarget.checked)}
              type="checkbox"
            />
            Floating portal внутри dialog
          </CheckboxLabel>
        </Controls>
        <output aria-live="polite">
          parent open={String(parentOpen)}, child open={String(childOpen)}
        </output>
        <DialogEventLog entries={entries} />
      </Panel>

      <SpikeDialog
        addLogEntry={addLogEntry}
        closeOnEscapeKeyDown={closeOnEscapeKeyDown}
        closeOnOutsideClick={closeOnOutsideClick}
        dialogId="parent"
        onOpenChange={setParentOpenSafely}
        open={parentOpen}
        placeFloatingInsideDialog={placeFloatingInsideDialog}
        title="Родительский dialog"
      >
        <FormGrid>
          <label>
            Текстовое поле
            <input data-testid="parent-input" placeholder="Введите значение" />
          </label>
          <label>
            Нативный dropdown
            <select defaultValue="first">
              <option value="first">Первый вариант</option>
              <option value="second">Второй вариант</option>
            </select>
          </label>
        </FormGrid>

        <HintExperiment dialogId="parent" />

        {longContent
          ? Array.from({ length: 12 }, (_, index) => (
              <p key={index}>
                Длинный контент, абзац {index + 1}. Он нужен для проверки внутренней и фоновой прокрутки.
              </p>
            ))
          : null}

        <Panel>
          <strong>Последние события</strong>
          <DialogEventLog entries={entries.slice(-10)} />
        </Panel>

        <DialogActions>
          <Button data-testid="child-open-trigger" onClick={() => setChildOpen(true)}>
            Открыть вложенный dialog
          </Button>
          <Button disabled={childOpen} onClick={() => setParentOpenSafely(false)}>
            Закрыть родительский
          </Button>
        </DialogActions>

        <SpikeDialog
          addLogEntry={addLogEntry}
          closeOnEscapeKeyDown={closeOnEscapeKeyDown}
          closeOnOutsideClick={closeOnOutsideClick}
          dialogId="child"
          nested
          onOpenChange={setChildOpen}
          open={childOpen}
          placeFloatingInsideDialog={placeFloatingInsideDialog}
          title="Вложенный dialog"
        >
          <p>Нижний Modal должен оставаться видимым, но неактивным.</p>
          <label>
            Поле вложенного окна
            <input data-testid="child-input" placeholder="Фокус остаётся в верхнем окне" />
          </label>
          <HintExperiment dialogId="child" />
          <Panel>
            <strong>Последние события</strong>
            <DialogEventLog entries={entries.slice(-10)} />
          </Panel>
          <DialogActions>
            <Button data-testid="child-close-button" onClick={() => setChildOpen(false)}>
              Закрыть вложенный dialog
            </Button>
          </DialogActions>
        </SpikeDialog>
      </SpikeDialog>
    </Stand>
  );
};
