import { createRef, forwardRef } from 'react';

import { act, cleanup, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import {
  TOOLTIP_DIMENSIONS,
  TOOLTIP_DIMENSION_PARAMETERS,
  TOOLTIP_LAYOUTS,
  TOOLTIP_POSITION_CONFIG,
} from './constants';
import { Tooltip } from './Tooltip';
import type { TooltipInternalPosition } from './types';
import type * as FloatingPortalModule from '../_internal/FloatingPortal';
import { getHintTooltipDirection } from '../_internal/FloatingPortal';

vi.mock('../../utils/getScrollbarSize', () => ({ getScrollbarSize: () => 16 }));

vi.mock('../_internal/FloatingPortal', async (importOriginal) => ({
  ...(await importOriginal<typeof FloatingPortalModule>()),
  getHintTooltipDirection: vi.fn(() => 'bottom'),
  FloatingPortal: forwardRef<
    HTMLDivElement,
    React.ComponentProps<'div'> & { targetElement: Element | null; container?: HTMLElement | null }
  >(({ targetElement: _targetElement, container, ...props }, ref) => (
    <div ref={ref} data-portal-container={container?.id} {...props} />
  )),
}));

class ResizeObserverMock implements ResizeObserver {
  static instances: ResizeObserverMock[] = [];
  readonly observe = vi.fn();
  readonly unobserve = vi.fn();
  readonly disconnect = vi.fn();
  private readonly callback: ResizeObserverCallback;

  constructor(callback: ResizeObserverCallback) {
    this.callback = callback;
    ResizeObserverMock.instances.push(this);
  }

  emit(height: number, width: number) {
    this.callback([{ contentRect: { height, width } } as ResizeObserverEntry], this);
  }
}

const targetElement = document.createElement('button');
type TooltipTestProps = Partial<React.ComponentProps<typeof Tooltip>> & { 'data-testid'?: string };
const renderTooltip = (props: TooltipTestProps = {}) =>
  render(
    <Tooltip targetElement={targetElement} {...props}>
      {props.children ?? 'Content'}
    </Tooltip>,
  );

describe('Tooltip', () => {
  let animationFrameCallback: FrameRequestCallback | undefined;

  beforeEach(() => {
    ResizeObserverMock.instances = [];
    vi.stubGlobal('ResizeObserver', ResizeObserverMock);
    vi.stubGlobal(
      'requestAnimationFrame',
      vi.fn((callback: FrameRequestCallback) => {
        animationFrameCallback = callback;
        return 1;
      }),
    );
    vi.stubGlobal('cancelAnimationFrame', vi.fn());
    vi.mocked(getHintTooltipDirection).mockReturnValue('bottom');
  });

  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
    vi.clearAllMocks();
  });

  it('renders children in an accessible tooltip', () => {
    renderTooltip();
    expect(screen.getByRole('tooltip')).toHaveTextContent('Content');
  });

  it('passes the explicit portal container to FloatingPortal', () => {
    const container = document.createElement('div');
    container.id = 'tooltip-root';

    renderTooltip({ container });

    expect(screen.getByRole('tooltip').parentElement?.parentElement).toHaveAttribute(
      'data-portal-container',
      'tooltip-root',
    );
  });

  it.each([
    ['', 'empty string'],
    [undefined, 'undefined'],
    [null, 'null'],
    [false, 'false'],
    [true, 'true'],
  ])('renders nothing for %s content', (content, _description) => {
    render(<Tooltip targetElement={targetElement}>{content}</Tooltip>);
    expect(screen.queryByRole('tooltip')).not.toBeInTheDocument();
  });

  it.each([0, <span key="node">Node content</span>])('renders valid falsy or React node content', (content) => {
    render(<Tooltip targetElement={targetElement}>{content}</Tooltip>);
    expect(screen.getByRole('tooltip')).toHaveTextContent(content === 0 ? '0' : 'Node content');
  });

  it('forwards HTML attributes to the tooltip container', () => {
    renderTooltip({ 'data-testid': 'tooltip', title: 'Tooltip title', className: 'custom-class' });
    expect(screen.getByTestId('tooltip')).toHaveAttribute('title', 'Tooltip title');
    expect(screen.getByTestId('tooltip')).toHaveClass('custom-class');
  });

  it('forwards ref to the interactive outer wrapper', () => {
    const ref = createRef<HTMLDivElement>();
    renderTooltip({ ref, 'data-testid': 'tooltip' });
    expect(ref.current).toBe(screen.getByTestId('tooltip').parentElement);
  });

  it.each(TOOLTIP_DIMENSIONS)('applies the %s dimension without forwarding internal props', (dimension) => {
    renderTooltip({ dimension, 'data-testid': 'tooltip' });
    expect(screen.getByTestId('tooltip')).toHaveAttribute('data-dimension', dimension);
    expect(screen.getByTestId('tooltip')).toHaveStyle({
      minHeight: `${TOOLTIP_DIMENSION_PARAMETERS[dimension].minHeight}px`,
      padding: TOOLTIP_DIMENSION_PARAMETERS[dimension].padding,
    });
    expect(screen.getByTestId('tooltip')).not.toHaveAttribute('dimension');
  });

  it('uses the medium dimension by default', () => {
    renderTooltip({ 'data-testid': 'tooltip' });
    expect(screen.getByTestId('tooltip')).toHaveAttribute('data-dimension', 'm');
  });

  it('calculates direction on the next animation frame', () => {
    const { unmount } = renderTooltip({ tooltipPosition: 'right' });
    expect(getHintTooltipDirection).not.toHaveBeenCalled();
    act(() => animationFrameCallback?.(0));
    expect(getHintTooltipDirection).toHaveBeenCalledWith(
      targetElement,
      expect.objectContaining({ x: 0, y: 0, width: 0, height: 0 }),
      expect.any(HTMLDivElement),
      'right',
      TOOLTIP_POSITION_CONFIG,
    );
    unmount();
    expect(cancelAnimationFrame).not.toHaveBeenCalled();
  });

  it('uses the target owner window to schedule direction calculation', () => {
    const iframe = document.createElement('iframe');
    document.body.append(iframe);
    const iframeTarget = iframe.contentDocument!.createElement('button');
    let iframeAnimationFrameCallback: FrameRequestCallback | undefined;
    const requestAnimationFrameSpy = vi
      .spyOn(iframe.contentWindow!, 'requestAnimationFrame')
      .mockImplementation((callback) => {
        iframeAnimationFrameCallback = callback;
        return 17;
      });
    const cancelAnimationFrameSpy = vi.spyOn(iframe.contentWindow!, 'cancelAnimationFrame');

    const { unmount } = render(<Tooltip targetElement={iframeTarget}>Content</Tooltip>);

    expect(requestAnimationFrameSpy).toHaveBeenCalledOnce();
    expect(requestAnimationFrame).not.toHaveBeenCalled();
    act(() => iframeAnimationFrameCallback?.(0));
    expect(getHintTooltipDirection).toHaveBeenCalledWith(
      iframeTarget,
      expect.objectContaining({ x: 0, y: 0, width: 0, height: 0 }),
      expect.any(HTMLDivElement),
      undefined,
      TOOLTIP_POSITION_CONFIG,
    );

    unmount();
    expect(cancelAnimationFrameSpy).not.toHaveBeenCalled();
    iframe.remove();
  });

  it.each(Object.entries(TOOLTIP_LAYOUTS))(
    'applies layout for the %s direction',
    (direction, { flexDirection, alignSelf, fullWidth, margin }) => {
      vi.mocked(getHintTooltipDirection).mockReturnValue(direction as TooltipInternalPosition);
      renderTooltip({ 'data-testid': 'tooltip' });
      act(() => animationFrameCallback?.(0));
      const wrapper = screen.getByTestId('tooltip').parentElement!;
      expect(wrapper).toHaveStyle({ alignSelf, margin });
      expect(wrapper.parentElement).toHaveStyle({ flexDirection });
      expect(wrapper.parentElement).toHaveStyle({ width: fullWidth ? '100%' : '0px' });
    },
  );

  it('makes the wrapper visible after mount', () => {
    renderTooltip({ 'data-testid': 'tooltip' });
    act(() => animationFrameCallback?.(0));
    expect(screen.getByTestId('tooltip').parentElement).toHaveStyle({ opacity: '1' });
  });

  it('observes the target and TooltipWrapper, then disconnects on unmount', () => {
    const { unmount } = renderTooltip();
    const observer = ResizeObserverMock.instances[0];
    const tooltipWrapper = screen.getByRole('tooltip').parentElement!;
    const floatingPortal = tooltipWrapper.parentElement!;
    expect(observer.observe).toHaveBeenCalledWith(targetElement);
    expect(observer.observe).toHaveBeenCalledWith(tooltipWrapper);
    expect(observer.observe).not.toHaveBeenCalledWith(floatingPortal);
    act(() => observer.emit(20, 100));
    expect(requestAnimationFrame).toHaveBeenCalledTimes(1);
    act(() => observer.emit(20, 100));
    expect(requestAnimationFrame).toHaveBeenCalledTimes(1);
    act(() => animationFrameCallback?.(0));
    act(() => observer.emit(20, 120));
    expect(requestAnimationFrame).toHaveBeenCalledTimes(2);
    act(() => animationFrameCallback?.(0));
    act(() => observer.emit(30, 120));
    expect(requestAnimationFrame).toHaveBeenCalledTimes(3);
    unmount();
    expect(observer.disconnect).toHaveBeenCalledOnce();
  });

  it.each(['scroll', 'resize'])('recalculates direction after a window %s', (eventName) => {
    renderTooltip();
    act(() => animationFrameCallback?.(0));
    expect(getHintTooltipDirection).toHaveBeenCalledTimes(1);

    act(() => window.dispatchEvent(new Event(eventName)));
    expect(getHintTooltipDirection).toHaveBeenCalledTimes(1);

    act(() => animationFrameCallback?.(0));
    expect(getHintTooltipDirection).toHaveBeenCalledTimes(2);
  });

  it('applies a newly selected direction after an environment update', () => {
    vi.mocked(getHintTooltipDirection).mockReturnValueOnce('bottom').mockReturnValue('top');
    renderTooltip({ 'data-testid': 'tooltip' });
    act(() => animationFrameCallback?.(0));

    act(() => window.dispatchEvent(new Event('resize')));
    act(() => animationFrameCallback?.(0));

    const wrapper = screen.getByTestId('tooltip').parentElement!;
    expect(wrapper).toHaveStyle({
      alignSelf: TOOLTIP_LAYOUTS.top.alignSelf,
      margin: TOOLTIP_LAYOUTS.top.margin,
    });
    expect(wrapper.parentElement).toHaveStyle({ flexDirection: TOOLTIP_LAYOUTS.top.flexDirection });
  });

  it('renders nothing without a target element', () => {
    render(<Tooltip targetElement={null}>Content</Tooltip>);
    expect(screen.queryByRole('tooltip')).not.toBeInTheDocument();
    expect(requestAnimationFrame).not.toHaveBeenCalled();
  });
});
