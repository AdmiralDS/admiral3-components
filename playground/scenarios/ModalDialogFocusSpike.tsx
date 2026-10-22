import { useRef, useState } from 'react';

import styled from 'styled-components';

import { Button } from '@admiral-ds/admiral3-components';

type InitialFocusMode = 'autofocus' | 'first' | 'heading' | 'empty';

const Layout = styled.div`
  display: grid;
  gap: 16px;
  padding: 16px;
`;

const NativeDialog = styled.dialog`
  width: min(520px, calc(100vw - 32px));
  padding: 24px;
  border: 0;
  border-radius: 12px;

  &::backdrop {
    background: rgb(0 0 0 / 56%);
  }
`;

const Row = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
`;

const describeFocus = () => {
  const active = document.activeElement;
  return active instanceof HTMLElement ? (active.dataset.testid ?? active.id ?? active.tagName.toLowerCase()) : 'none';
};

export const ModalDialogFocusSpike = () => {
  const parentRef = useRef<HTMLDialogElement>(null);
  const childRef = useRef<HTMLDialogElement>(null);
  const outsideRef = useRef<HTMLButtonElement>(null);
  const parentInputRef = useRef<HTMLInputElement>(null);
  const [mode, setMode] = useState<InitialFocusMode>('autofocus');
  const [openerVisible, setOpenerVisible] = useState(true);
  const [focusLog, setFocusLog] = useState<string[]>([]);

  const logFocus = (label: string) => setFocusLog((current) => [...current, `${label}: ${describeFocus()}`]);
  const openParent = () => {
    const dialog = parentRef.current;
    if (!dialog) return;

    dialog.showModal();
    queueMicrotask(() => {
      if (mode === 'autofocus') dialog.querySelector<HTMLElement>('[data-testid="focus-autofocus"]')?.focus();
      if (mode === 'heading') dialog.querySelector<HTMLElement>('[data-testid="focus-heading"]')?.focus();
      logFocus('parent opened');
    });
  };
  const closeParent = () => {
    parentRef.current?.close();
    queueMicrotask(() => logFocus('parent closed'));
  };
  const openChild = () => {
    childRef.current?.showModal();
    queueMicrotask(() => logFocus('child opened'));
  };
  const closeChild = () => {
    childRef.current?.close();
    queueMicrotask(() => logFocus('child closed'));
  };

  return (
    <Layout onFocusCapture={() => queueMicrotask(() => logFocus('focusin'))}>
      <h2>Native dialog focus spike</h2>
      <label>
        Initial focus
        <select
          aria-label="Initial focus mode"
          value={mode}
          onChange={(event) => setMode(event.currentTarget.value as InitialFocusMode)}
        >
          <option value="autofocus">explicit action target</option>
          <option value="first">first focusable</option>
          <option value="heading">static heading</option>
          <option value="empty">no focusable descendants</option>
        </select>
      </label>
      {openerVisible ? (
        <Button ref={outsideRef} data-testid="focus-parent-opener" onClick={openParent}>
          Открыть dialog
        </Button>
      ) : null}
      <Button data-testid="outside-focus-target">Внешняя цель</Button>
      <output data-testid="focus-log">{focusLog.join('\n')}</output>

      <NativeDialog aria-labelledby="focus-parent-title" data-testid="focus-parent-dialog" ref={parentRef}>
        <h2 data-testid="focus-heading" id="focus-parent-title" tabIndex={mode === 'heading' ? -1 : undefined}>
          Проверка фокуса
        </h2>

        {mode !== 'empty' ? (
          <>
            <label>
              Первое поле
              <input data-testid="focus-first" ref={parentInputRef} />
            </label>
            <Row>
              <Button data-testid="focus-autofocus">Целевое действие</Button>
              <Button data-testid="focus-open-child" onClick={openChild}>
                Открыть вложенный dialog
              </Button>
              <Button data-testid="focus-last" onClick={closeParent}>
                Закрыть
              </Button>
            </Row>
            <Row>
              <Button
                data-testid="focus-outside-programmatically"
                onClick={() => {
                  outsideRef.current?.focus();
                  logFocus('outside focus attempted');
                }}
              >
                Попытаться сфокусировать фон
              </Button>
              <Button data-testid="focus-remove-opener" onClick={() => setOpenerVisible(false)}>
                Удалить opener
              </Button>
            </Row>
          </>
        ) : (
          <p data-testid="focus-empty-content">Интерактивных потомков нет. Закрытие — Escape.</p>
        )}

        <NativeDialog aria-labelledby="focus-child-title" data-testid="focus-child-dialog" ref={childRef}>
          <h2 id="focus-child-title">Вложенный dialog</h2>
          <input data-testid="focus-child-first" />
          <Button
            data-testid="focus-parent-programmatically"
            onClick={() => {
              parentInputRef.current?.focus();
              logFocus('parent focus attempted');
            }}
          >
            Попытаться сфокусировать родителя
          </Button>
          <Button data-testid="focus-child-close" onClick={closeChild}>
            Закрыть вложенный
          </Button>
        </NativeDialog>
      </NativeDialog>
    </Layout>
  );
};
