import { createRef } from 'react';

import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';

import { Modal } from './Modal';
import { MODAL_DIMENSIONS, MODAL_DIMENSION_PARAMETERS } from './constants';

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
      minHeight: `${MODAL_DIMENSION_PARAMETERS[dimension].minHeight}px`,
    });
    expect(component).not.toHaveAttribute('dimension');
  });
});
