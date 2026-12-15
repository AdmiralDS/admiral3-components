import type { KeyboardEvent, RefObject } from 'react';

import { afterEach, describe, expect, it, vi } from 'vitest';

import { createFocusInHandler, focusModal, restoreModalFocus, trapTabFocus } from './focusManagement';
import { manager } from './ModalManager';

const createModal = (...children: HTMLElement[]) => {
  const modal = document.createElement('div');
  modal.tabIndex = -1;
  modal.append(...children);
  document.body.append(modal);
  return modal;
};

const createButton = (label: string) => {
  const button = document.createElement('button');
  button.textContent = label;
  return button;
};

const createTabEvent = (shiftKey = false) => {
  let prevented = false;
  return {
    event: {
      key: 'Tab',
      shiftKey,
      preventDefault: () => {
        prevented = true;
      },
    } as KeyboardEvent<HTMLDivElement>,
    wasPrevented: () => prevented,
  };
};

describe('Modal focus management', () => {
  afterEach(() => {
    document.body.replaceChildren();
    vi.restoreAllMocks();
  });

  it('focuses a connected initial target inside the Modal', () => {
    const target = createButton('Initial');
    const modal = createModal(target);

    focusModal(modal, { current: target });

    expect(target).toHaveFocus();
  });

  it.each(['outside', 'disconnected'] as const)('falls back to the Modal for an %s initial target', (kind) => {
    const modal = createModal();
    const target = createButton('Invalid');
    if (kind === 'outside') document.body.append(target);

    focusModal(modal, { current: target });

    expect(modal).toHaveFocus();
  });

  it('falls back to the Modal when a valid initial target does not accept focus', () => {
    const target = createButton('Unavailable');
    const modal = createModal(target);
    vi.spyOn(target, 'focus').mockImplementation(() => undefined);

    focusModal(modal, { current: target });

    expect(modal).toHaveFocus();
  });

  it('returns escaped focus to the last connected element inside the top Modal', () => {
    const target = createButton('Inside');
    const outside = createButton('Outside');
    const modal = createModal(target);
    document.body.append(outside);
    manager.add(modal, document.body);
    const reactTreeFocusTargetRef = { current: null };
    const handler = createFocusInHandler({
      modalElement: modal,
      reactTreeFocusTargetRef,
      lastFocusedInsideModalRef: { current: target },
    });
    outside.focus();

    handler({ target: outside } as unknown as FocusEvent);

    expect(target).toHaveFocus();
    expect(reactTreeFocusTargetRef.current).toBeNull();
    manager.remove(modal);
  });

  it('falls back to the Modal when its last focused element is no longer available', () => {
    const disconnected = createButton('Disconnected');
    const outside = createButton('Outside');
    const modal = createModal();
    document.body.append(outside);
    manager.add(modal, document.body);
    const handler = createFocusInHandler({
      modalElement: modal,
      reactTreeFocusTargetRef: { current: null },
      lastFocusedInsideModalRef: { current: disconnected },
    });
    outside.focus();

    handler({ target: outside } as unknown as FocusEvent);

    expect(modal).toHaveFocus();
    manager.remove(modal);
  });

  it('allows focus marked as belonging to the Modal React tree', () => {
    const portalledTarget = createButton('Portalled');
    const modal = createModal();
    document.body.append(portalledTarget);
    manager.add(modal, document.body);
    const reactTreeFocusTargetRef = { current: portalledTarget as EventTarget | null };
    const handler = createFocusInHandler({
      modalElement: modal,
      reactTreeFocusTargetRef,
      lastFocusedInsideModalRef: { current: modal },
    });
    portalledTarget.focus();

    handler({ target: portalledTarget } as unknown as FocusEvent);

    expect(portalledTarget).toHaveFocus();
    expect(reactTreeFocusTargetRef.current).toBeNull();
    manager.remove(modal);
  });

  it('does not enforce focus when the Modal is not topmost', () => {
    const lower = createModal();
    const top = createModal();
    const outside = createButton('Outside');
    document.body.append(outside);
    manager.add(lower, document.body);
    manager.add(top, document.body);
    const handler = createFocusInHandler({
      modalElement: lower,
      reactTreeFocusTargetRef: { current: null },
      lastFocusedInsideModalRef: { current: lower },
    });
    outside.focus();

    handler({ target: outside } as unknown as FocusEvent);

    expect(outside).toHaveFocus();
    manager.remove(top);
    manager.remove(lower);
  });

  it('keeps focus on the Modal when it has no tabbable descendants', () => {
    const modal = createModal();
    const { event, wasPrevented } = createTabEvent();
    modal.focus();

    trapTabFocus(event, modal);

    expect(wasPrevented()).toBe(true);
    expect(modal).toHaveFocus();
  });

  it('wraps forward Tab from the last element to the first', () => {
    const first = createButton('First');
    const last = createButton('Last');
    const modal = createModal(first, last);
    const { event, wasPrevented } = createTabEvent();
    last.focus();

    trapTabFocus(event, modal);

    expect(wasPrevented()).toBe(true);
    expect(first).toHaveFocus();
  });

  it.each([
    ['first element', false],
    ['Modal container', true],
  ] as const)('wraps backward Tab from the %s to the last element', (_label, startOnModal) => {
    const first = createButton('First');
    const last = createButton('Last');
    const modal = createModal(first, last);
    const { event, wasPrevented } = createTabEvent(true);
    (startOnModal ? modal : first).focus();

    trapTabFocus(event, modal);

    expect(wasPrevented()).toBe(true);
    expect(last).toHaveFocus();
  });

  it('does not interfere with Tab in the middle of the sequence', () => {
    const first = createButton('First');
    const middle = createButton('Middle');
    const last = createButton('Last');
    const modal = createModal(first, middle, last);
    const { event, wasPrevented } = createTabEvent();
    middle.focus();

    trapTabFocus(event, modal);

    expect(wasPrevented()).toBe(false);
    expect(middle).toHaveFocus();
  });

  it('restores focus to a configured connected target', () => {
    const previous = createButton('Previous');
    const configured = createButton('Configured');
    document.body.append(previous, configured);

    restoreModalFocus(previous, {
      restoreFocusRef: { current: configured },
      preventFocusRestore: false,
    });

    expect(configured).toHaveFocus();
  });

  it('falls back to the previously focused element when the configured target is disconnected', () => {
    const previous = createButton('Previous');
    const disconnected = createButton('Disconnected');
    document.body.append(previous);

    restoreModalFocus(previous, {
      restoreFocusRef: { current: disconnected } as RefObject<HTMLElement>,
      preventFocusRestore: false,
    });

    expect(previous).toHaveFocus();
  });

  it('does not restore focus when prevention is enabled', () => {
    const current = createButton('Current');
    const previous = createButton('Previous');
    document.body.append(current, previous);
    current.focus();

    restoreModalFocus(previous, { preventFocusRestore: true });

    expect(current).toHaveFocus();
  });
});
