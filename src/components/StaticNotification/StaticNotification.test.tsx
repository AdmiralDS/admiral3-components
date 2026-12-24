import { createRef } from 'react';

import { ServiceCheckSolid, ServiceCloseSolid, ServiceErrorSolid, ServiceInfoSolid } from '@admiral-ds/admiral3-icons';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { StaticNotification } from './index';

describe('StaticNotification', () => {
  afterEach(cleanup);

  it('renders children without status and close icons by default', () => {
    render(<StaticNotification data-testid="notification">Content</StaticNotification>);

    const notification = screen.getByTestId('notification');
    expect(notification).toHaveTextContent('Content');
    expect(notification.querySelector('svg')).toBeNull();
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });

  it('forwards native attributes and the ref to the root div and clears the ref on unmount', () => {
    const ref = createRef<HTMLDivElement>();
    const { unmount } = render(<StaticNotification ref={ref} id="notice" role="status" className="custom" />);

    const notification = screen.getByRole('status');
    expect(notification).toBeInstanceOf(HTMLDivElement);
    expect(notification).toHaveAttribute('id', 'notice');
    expect(notification).toHaveClass('custom');
    expect(ref.current).toBe(notification);
    unmount();
    expect(ref.current).toBeNull();
  });

  it.each([
    { title: 'Saved', content: 'Changes saved.' },
    { title: 'Saved', content: undefined },
    { title: undefined, content: 'Changes saved.' },
  ])('prefers title=$title and content=$content over children', ({ title, content }) => {
    render(
      <StaticNotification data-testid="notification" title={title} content={content}>
        Fallback
      </StaticNotification>,
    );

    const notification = screen.getByTestId('notification');
    if (title) expect(notification).toContainElement(screen.getByText(title));
    if (content) expect(notification).toContainElement(screen.getByText(content));
    expect(notification).not.toHaveTextContent('Fallback');
    expect(notification).not.toHaveAttribute('title');
    expect(notification).not.toHaveAttribute('content');
  });

  it('renders the title, content and button panel with their refs and keeps actions independent of closing', () => {
    const title = createRef<HTMLSpanElement>();
    const content = createRef<HTMLSpanElement>();
    const panel = createRef<HTMLDivElement>();
    const onUndo = vi.fn();
    const onClose = vi.fn();

    render(
      <StaticNotification showCloseIcon onClose={onClose} closeButtonProps={{ 'aria-label': 'Close' }}>
        <StaticNotification.Title ref={title}>Saved</StaticNotification.Title>
        <StaticNotification.Content ref={content}>Changes saved.</StaticNotification.Content>
        <StaticNotification.ButtonPanel ref={panel}>
          <button type="button" onClick={onUndo}>
            Undo
          </button>
        </StaticNotification.ButtonPanel>
      </StaticNotification>,
    );

    expect(title.current).toBe(screen.getByText('Saved'));
    expect(content.current).toBe(screen.getByText('Changes saved.'));
    const undo = screen.getByRole('button', { name: 'Undo' });
    expect(panel.current).toContainElement(undo);
    fireEvent.click(undo);
    expect(onUndo).toHaveBeenCalledOnce();
    expect(onClose).not.toHaveBeenCalled();
  });

  it.each([
    [undefined, ServiceInfoSolid],
    ['info', ServiceInfoSolid],
    ['success', ServiceCheckSolid],
    ['error', ServiceCloseSolid],
    ['warning', ServiceErrorSolid],
  ] as const)('renders the matching icon for status %s', (status, Icon) => {
    render(
      <>
        <StaticNotification data-testid="notification" status={status} showStatusIcon />
        <Icon data-testid="expected-icon" />
      </>,
    );

    const notification = screen.getByTestId('notification');
    expect(notification.querySelector('svg')?.innerHTML).toBe(screen.getByTestId('expected-icon').innerHTML);
    expect(notification).not.toHaveAttribute('status');
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });

  it('toggles the fill while the outline stays transparent', () => {
    const { rerender } = render(<StaticNotification data-testid="notification" filled outlined={false} />);
    const notification = screen.getByTestId('notification');
    expect(getComputedStyle(notification).borderTopColor).toBe('rgba(0, 0, 0, 0)');
    expect(getComputedStyle(notification).backgroundColor).toContain('--admiral-color-primary-base-3-rest');

    rerender(<StaticNotification data-testid="notification" outlined={false} />);
    expect(getComputedStyle(notification).borderTopColor).toBe('rgba(0, 0, 0, 0)');
    expect(getComputedStyle(notification).backgroundColor).toBe('rgba(0, 0, 0, 0)');
  });

  it('only shows the close button when requested and leaves dismissal to the parent', () => {
    const onClose = vi.fn();
    const props = { onClose, closeButtonProps: { 'aria-label': 'Dismiss' }, title: 'Saved' };
    const { rerender } = render(<StaticNotification {...props} />);
    expect(screen.queryByRole('button')).not.toBeInTheDocument();

    rerender(<StaticNotification {...props} showCloseIcon />);
    const close = screen.getByRole('button', { name: 'Dismiss' });
    expect(close).toHaveAttribute('type', 'button');
    fireEvent.click(close);
    expect(onClose).toHaveBeenCalledOnce();
    expect(screen.getByText('Saved')).toBeInTheDocument();
  });

  it('forwards disabled to the close button and suppresses onClose', () => {
    const onClose = vi.fn();
    render(<StaticNotification showCloseIcon onClose={onClose} closeButtonProps={{ disabled: true }} />);

    const close = screen.getByRole('button');
    expect(close).toBeDisabled();
    fireEvent.click(close);
    expect(onClose).not.toHaveBeenCalled();
  });
});
