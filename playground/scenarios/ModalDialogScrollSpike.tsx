import { useEffect, useRef, useState } from 'react';

import styled from 'styled-components';

import { Button } from '@admiral-ds/admiral3-components';

const Page = styled.div`
  min-height: 240vh;
  padding: 16px;
  background: linear-gradient(#ffffff 0 50%, #dbe8ff 50% 100%);
`;

const Controls = styled.div`
  position: fixed;
  z-index: 1;
  top: 16px;
  left: 16px;
  display: grid;
  gap: 12px;
  padding: 16px;
  background: white;
  border: 1px solid #a6a6a6;
  border-radius: 8px;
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

const ScrollArea = styled.div`
  max-height: 180px;
  margin: 16px 0;
  padding: 12px;
  overflow: auto;
  overscroll-behavior: contain;
  border: 1px solid #a6a6a6;
`;

const usePageScrollLock = (locked: boolean) => {
  useEffect(() => {
    if (!locked) return;

    const root = document.documentElement;
    const previousOverflow = root.style.overflow;
    const previousPaddingRight = root.style.paddingRight;
    const scrollbarWidth = window.innerWidth - root.clientWidth;
    const paddingRight = Number.parseFloat(window.getComputedStyle(root).paddingRight) || 0;

    root.style.overflow = 'hidden';
    if (scrollbarWidth > 0) root.style.paddingRight = `${paddingRight + scrollbarWidth}px`;

    return () => {
      root.style.overflow = previousOverflow;
      root.style.paddingRight = previousPaddingRight;
    };
  }, [locked]);
};

export const ModalDialogScrollSpike = () => {
  const parentRef = useRef<HTMLDialogElement>(null);
  const childRef = useRef<HTMLDialogElement>(null);
  const [managedLock, setManagedLock] = useState(false);
  const [parentOpen, setParentOpen] = useState(false);
  const [childOpen, setChildOpen] = useState(false);
  const [scrollY, setScrollY] = useState(0);
  const hasOpenDialog = parentOpen || childOpen;

  usePageScrollLock(managedLock && hasOpenDialog);

  useEffect(() => {
    const updateScrollY = () => setScrollY(Math.round(window.scrollY));
    updateScrollY();
    window.addEventListener('scroll', updateScrollY, { passive: true });
    return () => window.removeEventListener('scroll', updateScrollY);
  }, []);

  useEffect(() => {
    const dialog = parentRef.current;
    if (!dialog) return;
    if (parentOpen && !dialog.open) dialog.showModal();
    if (!parentOpen && dialog.open) dialog.close();
  }, [parentOpen]);

  useEffect(() => {
    const dialog = childRef.current;
    if (!dialog) return;
    if (childOpen && !dialog.open) dialog.showModal();
    if (!childOpen && dialog.open) dialog.close();
  }, [childOpen]);

  return (
    <Page>
      <Controls>
        <label>
          <input
            checked={managedLock}
            data-testid="scroll-managed-lock"
            type="checkbox"
            onChange={(event) => setManagedLock(event.currentTarget.checked)}
          />{' '}
          managed scroll lock
        </label>
        <Button data-testid="scroll-parent-opener" onClick={() => setParentOpen(true)}>
          Открыть dialog
        </Button>
        <output data-testid="scroll-window-y">window.scrollY: {scrollY}</output>
      </Controls>

      <p>Высокая страница нужна для проверки wheel, клавиатуры и программной прокрутки.</p>

      <NativeDialog aria-labelledby="scroll-parent-title" data-testid="scroll-parent-dialog" ref={parentRef}>
        <h2 id="scroll-parent-title">Scroll lock spike</h2>
        <ScrollArea data-testid="scroll-dialog-content" tabIndex={0}>
          {Array.from({ length: 20 }, (_, index) => (
            <p key={index}>Прокручиваемая строка внутри Modal {index + 1}</p>
          ))}
        </ScrollArea>
        <Button data-testid="scroll-open-child" onClick={() => setChildOpen(true)}>
          Открыть вложенный dialog
        </Button>{' '}
        <Button data-testid="scroll-close-parent" onClick={() => setParentOpen(false)}>
          Закрыть
        </Button>
        <NativeDialog aria-labelledby="scroll-child-title" data-testid="scroll-child-dialog" ref={childRef}>
          <h2 id="scroll-child-title">Вложенный dialog</h2>
          <Button data-testid="scroll-close-child" onClick={() => setChildOpen(false)}>
            Закрыть вложенный
          </Button>
        </NativeDialog>
      </NativeDialog>
    </Page>
  );
};
