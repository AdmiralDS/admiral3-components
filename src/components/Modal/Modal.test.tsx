import { createRef } from 'react';

import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { MODAL_DIMENSIONS, MODAL_WIDTH } from './constants';
import { Modal } from './Modal';

describe('Modal', () => {
  afterEach(() => {
    cleanup();
  });

  it('renders children', () => {
    render(<Modal data-testid="modal">Content</Modal>);

    const component = screen.getByTestId('modal');

    expect(component).toHaveTextContent('Content');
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

  it.each(MODAL_DIMENSIONS)('applies the %s dimension without forwarding it to the DOM', (dimension) => {
    render(<Modal data-testid="modal" dimension={dimension} />);

    const component = screen.getByTestId('modal');

    expect(component).toHaveStyle({
      width: `${MODAL_WIDTH[dimension]}px`,
    });
    expect(component).not.toHaveAttribute('dimension');
  });

  it('requests close on Escape when enabled', () => {
    const onClose = vi.fn();
    render(<Modal closeOnEscapeKeyDown onClose={onClose} />);

    fireEvent.keyDown(screen.getByRole('dialog'), { key: 'Escape' });

    expect(onClose).toHaveBeenCalledOnce();
  });

  it('renders an accessible close button', () => {
    render(<Modal locale={{ closeButtonAriaLabel: 'Закрыть окно' }} />);

    expect(screen.getByRole('button', { name: 'Закрыть окно' })).toBeInTheDocument();
  });
});
