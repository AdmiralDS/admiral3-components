import type { PropsWithChildren } from 'react';

import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { createPortal } from 'react-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';

import type { UseClickOutsideOptions } from './useClickOutside';
import { useClickOutside } from './useClickOutside';

interface InsideAreaProps extends PropsWithChildren {
  enabled?: boolean;
  onClickOutside: UseClickOutsideOptions['onClickOutside'];
}

const InsideArea = ({ children, enabled, onClickOutside }: InsideAreaProps) => {
  const insideProps = useClickOutside({ ownerDocument: document, enabled, onClickOutside });

  return (
    <div data-testid="inside" {...insideProps}>
      {children}
    </div>
  );
};

describe('useClickOutside', () => {
  afterEach(cleanup);

  it('calls onClickOutside after an interaction starts outside and produces a click', () => {
    const onClickOutside = vi.fn();
    render(
      <>
        <InsideArea onClickOutside={onClickOutside} />
        <button data-testid="outside">Outside</button>
      </>,
    );
    const outside = screen.getByTestId('outside');

    fireEvent.pointerDown(outside);
    expect(onClickOutside).not.toHaveBeenCalled();
    fireEvent.click(outside);

    expect(onClickOutside).toHaveBeenCalledOnce();
    expect(onClickOutside).toHaveBeenCalledWith(expect.any(MouseEvent));
  });

  it('does not treat a click without a preceding pointerdown as an outside click', () => {
    const onClickOutside = vi.fn();
    render(
      <>
        <InsideArea onClickOutside={onClickOutside} />
        <button data-testid="outside">Outside</button>
      </>,
    );

    fireEvent.click(screen.getByTestId('outside'));

    expect(onClickOutside).not.toHaveBeenCalled();
  });

  it('does not call onClickOutside for an interaction inside the marked React subtree', () => {
    const onClickOutside = vi.fn();
    render(<InsideArea onClickOutside={onClickOutside} />);
    const inside = screen.getByTestId('inside');

    fireEvent.pointerDown(inside);
    fireEvent.click(inside);

    expect(onClickOutside).not.toHaveBeenCalled();
  });

  it('treats a nested React portal as part of the marked React subtree', () => {
    const onClickOutside = vi.fn();
    render(
      <InsideArea onClickOutside={onClickOutside}>
        {createPortal(<button data-testid="nested-portal">Nested portal</button>, document.body)}
      </InsideArea>,
    );
    const nestedPortal = screen.getByTestId('nested-portal');

    fireEvent.pointerDown(nestedPortal);
    fireEvent.click(nestedPortal);

    expect(onClickOutside).not.toHaveBeenCalled();
  });

  it('clears an unfinished outside interaction on pointercancel', () => {
    const onClickOutside = vi.fn();
    render(
      <>
        <InsideArea onClickOutside={onClickOutside} />
        <button data-testid="outside">Outside</button>
      </>,
    );
    const outside = screen.getByTestId('outside');

    fireEvent.pointerDown(outside);
    fireEvent.pointerCancel(outside);
    fireEvent.click(outside);

    expect(onClickOutside).not.toHaveBeenCalled();
  });

  it('does not track outside clicks while disabled', () => {
    const onClickOutside = vi.fn();
    render(
      <>
        <InsideArea enabled={false} onClickOutside={onClickOutside} />
        <button data-testid="outside">Outside</button>
      </>,
    );
    const outside = screen.getByTestId('outside');

    fireEvent.pointerDown(outside);
    fireEvent.click(outside);

    expect(onClickOutside).not.toHaveBeenCalled();
  });
});
