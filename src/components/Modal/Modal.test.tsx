import { createRef } from 'react';

import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { createPortal } from 'react-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { Modal } from './Modal';
import type { ModalCloseButtonProps } from './types';

describe('Modal', () => {
  afterEach(() => {
    cleanup();
  });

  it('renders children', () => {
    render(<Modal data-testid="modal">Content</Modal>);

    const component = screen.getByTestId('modal');

    expect(component).toHaveTextContent('Content');
  });

  it('renders an accessible modal dialog container', () => {
    render(<Modal aria-label="Confirmation" />);

    const dialog = screen.getByRole('dialog', { name: 'Confirmation' });
    expect(dialog).toHaveAttribute('aria-modal', 'true');
    expect(dialog).toHaveAttribute('tabindex', '-1');
  });

  it('forwards div attributes to the root element', () => {
    render(<Modal data-testid="modal" title="Modal" />);

    const component = screen.getByTestId('modal');

    expect(component).toHaveAttribute('data-testid', 'modal');
    expect(component).toHaveAttribute('title', 'Modal');
  });

  it('forwards ref to the root element', () => {
    const ref = createRef<HTMLDivElement>();

    render(<Modal ref={ref} data-testid="modal" />);

    expect(ref.current).toBe(screen.getByTestId('modal'));
  });

  it.each([
    [480, '480px'],
    ['32rem', '32rem'],
  ] as const)('applies the %s width without forwarding it to the DOM', (width, expectedWidth) => {
    render(<Modal data-testid="modal" width={width} />);

    const component = screen.getByTestId('modal');

    expect(component).toHaveStyle({ width: expectedWidth });
    expect(component).not.toHaveAttribute('width');
  });

  it('renders the portal in a custom container', () => {
    const container = document.createElement('div');
    document.body.append(container);

    render(<Modal container={container}>Content</Modal>);

    expect(container).toContainElement(screen.getByRole('dialog'));
    container.remove();
  });

  it('applies safe overlay customizations', () => {
    render(
      <Modal
        overlayStyles={{
          className: 'custom-overlay',
          style: { backgroundColor: 'rgb(1, 2, 3)' },
        }}
      />,
    );

    const overlay = screen.getByRole('dialog').parentElement;
    expect(overlay).toHaveClass('custom-overlay');
    expect(overlay).toHaveStyle({ backgroundColor: 'rgb(1, 2, 3)' });
  });

  it('requests close on Escape when enabled', () => {
    const onClose = vi.fn();
    render(<Modal closeOnEscapeKeyDown onClose={onClose} />);

    fireEvent.keyDown(screen.getByRole('dialog'), { key: 'Escape' });

    expect(onClose).toHaveBeenCalledOnce();
  });

  it('ignores Escape when closing by Escape is disabled', () => {
    const onClose = vi.fn();
    render(<Modal onClose={onClose} />);

    fireEvent.keyDown(screen.getByRole('dialog'), { key: 'Escape' });

    expect(onClose).not.toHaveBeenCalled();
  });

  it('does not request close when a child prevents the Escape event', () => {
    const onClose = vi.fn();
    render(
      <Modal closeOnEscapeKeyDown onClose={onClose}>
        <button type="button" onKeyDown={(event) => event.preventDefault()}>
          Child action
        </button>
      </Modal>,
    );

    fireEvent.keyDown(screen.getByRole('button', { name: 'Child action' }), { key: 'Escape' });

    expect(onClose).not.toHaveBeenCalled();
  });

  it('renders an accessible close button', () => {
    render(<Modal />);

    expect(screen.getByRole('button', { name: 'Закрыть' })).toBeInTheDocument();
  });

  it('does not render the close button when showCloseIcon is disabled', () => {
    render(<Modal showCloseIcon={false} />);

    expect(screen.queryByRole('button', { name: 'Закрыть' })).not.toBeInTheDocument();
  });

  it('requests close only when the overlay itself is pressed', () => {
    const onClose = vi.fn();
    render(
      <Modal closeOnOutsideClick onClose={onClose}>
        <button type="button">Inside action</button>
      </Modal>,
    );

    fireEvent.mouseDown(screen.getByRole('button', { name: 'Inside action' }));
    expect(onClose).not.toHaveBeenCalled();

    fireEvent.mouseDown(screen.getByRole('dialog').parentElement!);
    expect(onClose).toHaveBeenCalledOnce();
  });

  it('ignores an overlay press when outside click closing is disabled', () => {
    const onClose = vi.fn();
    render(<Modal onClose={onClose} />);

    fireEvent.mouseDown(screen.getByRole('dialog').parentElement!);

    expect(onClose).not.toHaveBeenCalled();
  });

  it.each([
    ['Escape', (dialog: HTMLElement) => fireEvent.keyDown(dialog, { key: 'Escape' })],
    ['outside press', (dialog: HTMLElement) => fireEvent.mouseDown(dialog.parentElement!)],
  ] as const)('lets only the top Modal handle %s', (_interaction, interact) => {
    const onLowerClose = vi.fn();
    const onTopClose = vi.fn();
    const renderModals = (showTop: boolean) => (
      <Modal closeOnEscapeKeyDown closeOnOutsideClick onClose={onLowerClose} aria-label="Lower Modal">
        {showTop && <Modal closeOnEscapeKeyDown closeOnOutsideClick onClose={onTopClose} aria-label="Top Modal" />}
      </Modal>
    );
    const { rerender } = render(renderModals(false));
    rerender(renderModals(true));

    interact(screen.getByRole('dialog', { name: 'Lower Modal' }));
    expect(onLowerClose).not.toHaveBeenCalled();

    interact(screen.getByRole('dialog', { name: 'Top Modal' }));
    expect(onTopClose).toHaveBeenCalledOnce();
  });

  it('keeps scroll locked until the last Modal in the container unmounts', () => {
    const renderModals = (showLower: boolean, showTop: boolean) => (
      <>
        {showLower && <Modal aria-label="Lower Modal" />}
        {showTop && <Modal aria-label="Top Modal" />}
      </>
    );
    const { rerender } = render(renderModals(true, true));

    expect(document.body.style.overflow).toBe('hidden');
    rerender(renderModals(true, false));
    expect(document.body.style.overflow).toBe('hidden');
    rerender(renderModals(false, false));
    expect(document.body.style.overflow).toBe('');
  });

  it('passes safe attributes to the close button and keeps its internal attributes', () => {
    render(
      <Modal
        closeButtonProps={{
          'aria-label': 'Закрыть окно',
          'data-testid': 'modal-close-button',
          id: 'close-modal',
          title: 'Закрыть',
          tabIndex: -1,
        }}
      />,
    );

    const closeButton = screen.getByRole('button', { name: 'Закрыть окно' });

    expect(closeButton).toHaveAttribute('data-testid', 'modal-close-button');
    expect(closeButton).toHaveAttribute('id', 'close-modal');
    expect(closeButton).toHaveAttribute('title', 'Закрыть');
    expect(closeButton).toHaveAttribute('tabindex', '-1');
    expect(closeButton).toHaveAttribute('type', 'button');
  });

  it('protects the close button type and click handler at runtime', () => {
    const externalOnClick = vi.fn();
    const onClose = vi.fn();
    const unsafeProps = { type: 'submit', onClick: externalOnClick } as unknown as ModalCloseButtonProps;

    render(<Modal onClose={onClose} closeButtonProps={unsafeProps} />);
    fireEvent.click(screen.getByRole('button', { name: 'Закрыть' }));

    expect(screen.getByRole('button', { name: 'Закрыть' })).toHaveAttribute('type', 'button');
    expect(externalOnClick).not.toHaveBeenCalled();
    expect(onClose).toHaveBeenCalledOnce();
  });

  it('moves focus to initialFocusRef when the Modal opens', () => {
    const initialFocusRef = createRef<HTMLButtonElement>();

    render(
      <Modal initialFocusRef={initialFocusRef}>
        <button type="button">First action</button>
        <button ref={initialFocusRef} type="button">
          Preferred action
        </button>
      </Modal>,
    );

    expect(initialFocusRef.current).toHaveFocus();
  });

  it('restores focus to the element that was active before the Modal opened by default', () => {
    const openButtonRef = createRef<HTMLButtonElement>();
    const renderModal = (opened: boolean) => (
      <>
        <button ref={openButtonRef} type="button">
          Open Modal
        </button>
        {opened && <Modal>Content</Modal>}
      </>
    );
    const { rerender } = render(renderModal(false));

    act(() => openButtonRef.current?.focus());
    rerender(renderModal(true));
    rerender(renderModal(false));

    expect(openButtonRef.current).toHaveFocus();
  });

  it('does not restore focus when preventFocusRestore is enabled', () => {
    const openButtonRef = createRef<HTMLButtonElement>();
    const restoreFocusRef = createRef<HTMLButtonElement>();
    const renderModal = (opened: boolean) => (
      <>
        <button ref={openButtonRef} type="button">
          Open Modal
        </button>
        <button ref={restoreFocusRef} type="button">
          Next action
        </button>
        {opened && (
          <Modal restoreFocusRef={restoreFocusRef} preventFocusRestore>
            Content
          </Modal>
        )}
      </>
    );
    const { rerender } = render(renderModal(false));

    act(() => openButtonRef.current?.focus());
    rerender(renderModal(true));
    rerender(renderModal(false));

    expect(openButtonRef.current).not.toHaveFocus();
    expect(restoreFocusRef.current).not.toHaveFocus();
  });

  it('restores focus when it is moved outside the top Modal', () => {
    render(
      <>
        <button type="button">Background action</button>
        <Modal>
          <button type="button">Modal action</button>
        </Modal>
      </>,
    );

    const modalAction = screen.getByRole('button', { name: 'Modal action' });
    const backgroundAction = screen.getByRole('button', { name: 'Background action' });

    act(() => modalAction.focus());
    act(() => backgroundAction.focus());

    expect(modalAction).toHaveFocus();
  });

  it('allows focus in a React portal that is logically nested in the Modal', () => {
    const PortalledAction = () => createPortal(<button type="button">Portalled action</button>, document.body);

    render(
      <Modal>
        <button type="button">Modal action</button>
        <PortalledAction />
      </Modal>,
    );

    const portalledAction = screen.getByRole('button', { name: 'Portalled action' });

    act(() => portalledAction.focus());

    expect(portalledAction).toHaveFocus();
  });

  it('lets only the top Modal enforce focus', () => {
    const renderModals = (showTopModal: boolean) => (
      <Modal>
        <button type="button">Lower Modal action</button>
        {showTopModal && (
          <Modal>
            <button type="button">Top Modal action</button>
          </Modal>
        )}
      </Modal>
    );

    const { rerender } = render(renderModals(false));
    rerender(renderModals(true));

    const lowerModalAction = screen.getByRole('button', { name: 'Lower Modal action' });
    const topModalAction = screen.getByRole('button', { name: 'Top Modal action' });

    act(() => topModalAction.focus());
    act(() => lowerModalAction.focus());

    expect(topModalAction).toHaveFocus();
  });
});
