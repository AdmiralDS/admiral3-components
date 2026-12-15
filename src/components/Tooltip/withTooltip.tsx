import type { ComponentRef, ComponentType } from 'react';
import { forwardRef, useCallback } from 'react';

import { Tooltip } from './Tooltip';
import type { WithTooltipProps } from './types';
import { TOOLTIP_DELAY, useTooltip } from './useTooltip';
import { hasSlotContent } from '../../utils/hasSlotContent';
import { refSetter } from '../../utils/refSetter';

/**
 * Добавляет компоненту стандартное поведение Tooltip.
 *
 * Оборачиваемый компонент должен принимать ref и передавать его корневому HTML-элементу.
 */
export function withTooltip<T extends object>(Component: ComponentType<T>) {
  type TargetElement = Extract<ComponentRef<typeof Component>, HTMLElement>;

  const ComponentWithTooltip = forwardRef<TargetElement, T & WithTooltipProps>(
    (
      {
        renderContent,
        withDelay = false,
        tooltipRef,
        tooltipTargetElement,
        tooltipContainer,
        tooltipPosition,
        tooltipDimension,
        tooltipStyles,
        ...componentProps
      },
      ref,
    ) => {
      const { isVisible, triggerProps, tooltipProps } = useTooltip<TargetElement>({
        delay: withDelay ? TOOLTIP_DELAY : 0,
        targetElement: tooltipTargetElement,
      });
      const targetHookRef = triggerProps.ref;
      const tooltipHookRef = tooltipProps.ref;

      const mergedTargetRef = useCallback(
        (element: TargetElement | null) => refSetter(ref, targetHookRef)(element),
        [ref, targetHookRef],
      );
      const mergedTooltipRef = useCallback(
        (element: HTMLDivElement | null) => refSetter(tooltipRef, tooltipHookRef)(element),
        [tooltipRef, tooltipHookRef],
      );
      const content = renderContent();
      const hasContent = hasSlotContent(content);

      const describedBy = [
        (componentProps as { 'aria-describedby'?: string })['aria-describedby'],
        hasContent ? triggerProps['aria-describedby'] : undefined,
      ]
        .filter(Boolean)
        .join(' ');
      const wrappedComponentProps = {
        ...componentProps,
        ref: mergedTargetRef,
        'aria-describedby': describedBy || undefined,
      } as T;

      return (
        <>
          <Component {...wrappedComponentProps} />
          {isVisible && hasContent && (
            <Tooltip
              {...tooltipProps}
              ref={mergedTooltipRef}
              container={tooltipContainer}
              dimension={tooltipDimension}
              tooltipPosition={tooltipPosition}
              tooltipStyles={tooltipStyles}
            >
              {content}
            </Tooltip>
          )}
        </>
      );
    },
  );

  return ComponentWithTooltip;
}
