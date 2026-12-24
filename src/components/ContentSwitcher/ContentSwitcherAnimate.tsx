import { forwardRef, useLayoutEffect, useMemo, useRef, useState } from 'react';

import { refSetter } from '#src/utils/refSetter';

import { CONTENT_SWITCHER_DIMENSION_PARAMETERS } from './constants';
import { StyledContentSwitcherAnimate } from './style';
import type { ContentSwitcherAnimateProps, ContentSwitcherIndicator, ContentSwitcherIndicatorBounds } from './types';

const itemSelector = ':scope > button';

const measureIndicator = (container: HTMLDivElement): ContentSwitcherIndicatorBounds | undefined => {
  const item = container.querySelector<HTMLButtonElement>(`${itemSelector}[aria-checked='true']`);
  if (!item || item.offsetParent !== container) return;

  const { offsetLeft: left, offsetWidth: width } = item;
  return width ? { left, width } : undefined;
};

const equalIndicatorBounds = (first?: ContentSwitcherIndicatorBounds, second?: ContentSwitcherIndicatorBounds) =>
  first?.left === second?.left && first?.width === second?.width;

export const ContentSwitcherAnimate = forwardRef<HTMLDivElement, ContentSwitcherAnimateProps>(
  ({ adaptive, appearance, children, dimension, outlined, selectedValue, ...props }, ref) => {
    const containerRef = useRef<HTMLDivElement>(null);
    const mergedRef = useMemo(() => refSetter(containerRef, ref), [ref]);
    const [indicator, setIndicator] = useState<ContentSwitcherIndicator>();

    useLayoutEffect(() => {
      const container = containerRef.current;
      if (!container) return;

      const { fonts, defaultView } = container.ownerDocument;
      let active = true;
      let pendingFonts: Promise<FontFaceSet> | undefined;

      const updateIndicator = (next: ContentSwitcherIndicatorBounds | undefined, animate: boolean) => {
        setIndicator((current) => (equalIndicatorBounds(current, next) ? current : next && { ...next, animate }));
      };
      const updateBounds = (animate: boolean) => {
        const bounds = measureIndicator(container);
        const fontsReady = bounds && fonts?.status === 'loading' ? fonts.ready : undefined;
        updateIndicator(fontsReady ? undefined : bounds, animate);

        if (fontsReady && fontsReady !== pendingFonts) {
          pendingFonts = fontsReady;
          void fontsReady.then(() => {
            if (active) updateIndicator(measureIndicator(container), animate);
          });
        }
      };

      updateBounds(true);

      const observer =
        adaptive && defaultView?.ResizeObserver ? new defaultView.ResizeObserver(() => updateBounds(false)) : undefined;
      if (observer) {
        observer.observe(container);
        container.querySelectorAll(itemSelector).forEach((item) => observer.observe(item));
      }

      return () => {
        active = false;
        observer?.disconnect();
      };
    }, [adaptive, appearance, children, dimension, props.className, props.dir, props.style, selectedValue]);

    return (
      <StyledContentSwitcherAnimate
        {...props}
        ref={mergedRef}
        role="radiogroup"
        data-appearance={appearance}
        data-dimension={dimension}
        data-outlined={outlined && (appearance === 'ghost' || appearance === 'ghostContrast') ? '' : undefined}
        $appearance={appearance}
        $dimension={dimension}
        $adaptive={adaptive}
        $indicator={indicator}
        $trackPadding={appearance === 'flat' ? CONTENT_SWITCHER_DIMENSION_PARAMETERS[dimension].trackPadding : 0}
      >
        {children}
      </StyledContentSwitcherAnimate>
    );
  },
);

ContentSwitcherAnimate.displayName = 'ContentSwitcherAnimate';
