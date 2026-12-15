import { forwardRef, useCallback, useLayoutEffect, useMemo, useRef, useState } from 'react';
import type { ForwardRefExoticComponent, KeyboardEvent, PropsWithoutRef, RefAttributes } from 'react';

import { useRovingFocus } from '#src/hooks/useRovingFocus';
import { refSetter } from '#src/utils/refSetter';

import { CONTENT_SWITCHER_DIMENSION_PARAMETERS } from './constants';
import { ContentSwitcherContext, type ContentSwitcherContextValue } from './ContentSwitcherContext';
import { ContentSwitcherItem } from './ContentSwitcherItem';
import { StyledContentSwitcher } from './style';
import type {
  ContentSwitcherAppearance,
  ContentSwitcherIndicator,
  ContentSwitcherIndicatorBounds,
  ContentSwitcherProps,
} from './types';

type ContentSwitcherCompound = ForwardRefExoticComponent<
  PropsWithoutRef<ContentSwitcherProps> & RefAttributes<HTMLDivElement>
> & {
  Item: typeof ContentSwitcherItem;
};

const itemSelector = ':scope > button';

const measureIndicator = (
  container: HTMLDivElement | null,
  appearance: ContentSwitcherAppearance,
): ContentSwitcherIndicatorBounds | undefined => {
  if (appearance === 'simple') return;

  const item = container?.querySelector<HTMLButtonElement>(`${itemSelector}[aria-checked='true']`);
  if (!item || item.offsetParent !== container) return;

  const { offsetLeft: left, offsetWidth: width } = item;
  return width ? { left, width } : undefined;
};

const equalIndicatorBounds = (first?: ContentSwitcherIndicatorBounds, second?: ContentSwitcherIndicatorBounds) =>
  first?.left === second?.left && first?.width === second?.width;

/** Переключает режим отображения связанного контента в пределах одного блока. */
export const ContentSwitcher = forwardRef<HTMLDivElement, ContentSwitcherProps>(
  (
    {
      children,
      appearance = 'flat',
      dimension = 'm',
      outlined,
      adaptive = false,
      value,
      defaultValue,
      onChange,
      onKeyDown,
      onFocus,
      onBlur,
      ...props
    },
    ref,
  ) => {
    const containerRef = useRef<HTMLDivElement>(null);
    const mergedRef = useMemo(() => refSetter(containerRef, ref), [ref]);
    const registeredValues = useRef(new Set<string>());
    const [availableValues, setAvailableValues] = useState<string[]>();
    const [uncontrolledValue, setUncontrolledValue] = useState(defaultValue);
    const [indicator, setIndicator] = useState<ContentSwitcherIndicator>();

    const firstValue = availableValues?.[0];
    const uncontrolled = value === undefined;
    const currentValue = uncontrolled ? uncontrolledValue : value;
    const selectedValue =
      currentValue !== undefined && availableValues?.includes(currentValue)
        ? currentValue
        : uncontrolled
          ? firstValue
          : undefined;

    if (uncontrolled && availableValues && uncontrolledValue !== selectedValue) setUncontrolledValue(selectedValue);

    const entryValue = selectedValue ?? firstValue;
    const {
      focusableItemId,
      registerItem: registerRovingItem,
      updateItem,
      getItems,
      onKeyDown: handleRovingKeyDown,
      onFocus: handleRovingFocus,
      onBlur: handleRovingBlur,
    } = useRovingFocus<HTMLButtonElement, string>({
      containerRef,
      entryItemId: entryValue ?? currentValue,
      navigationAxis: 'horizontal',
    });

    const registerItem = useCallback<ContentSwitcherContextValue['registerItem']>(
      (item) => {
        const values = registeredValues.current;
        if (values.has(item.id)) {
          throw new Error(`ContentSwitcher.Item value "${item.id}" must be unique in its group`);
        }

        const unregister = registerRovingItem(item);
        values.add(item.id);
        return () => {
          values.delete(item.id);
          unregister();
        };
      },
      [registerRovingItem],
    );

    useLayoutEffect(() => {
      const container = containerRef.current;
      if (!container) return;

      const items = getItems(true).filter(({ ref: itemRef }) => container.contains(itemRef.current));
      // Первый рендер ещё не видит регистрации из layout-эффектов сегментов.
      if (availableValues === undefined && items.length === 0 && getItems().length === 0) return;

      if (availableValues?.length !== items.length || items.some(({ id }, index) => availableValues[index] !== id)) {
        setAvailableValues(items.map(({ id }) => id));
      }
    }, [availableValues, children, getItems]);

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
        const bounds = measureIndicator(container, appearance);
        const fontsReady = bounds && fonts?.status === 'loading' ? fonts.ready : undefined;
        updateIndicator(fontsReady ? undefined : bounds, animate);

        if (fontsReady && fontsReady !== pendingFonts) {
          pendingFonts = fontsReady;
          void fontsReady.then(() => {
            if (active) updateIndicator(measureIndicator(container, appearance), animate);
          });
        }
      };

      updateBounds(true);

      const observer =
        adaptive && appearance !== 'simple' && defaultView?.ResizeObserver
          ? new defaultView.ResizeObserver(() => updateBounds(false))
          : undefined;
      if (observer) {
        observer.observe(container);
        container.querySelectorAll(itemSelector).forEach((item) => observer.observe(item));
      }

      return () => {
        active = false;
        observer?.disconnect();
      };
    }, [adaptive, appearance, children, dimension, props.className, props.dir, props.style, selectedValue]);

    const select = useCallback(
      (nextValue: string) => {
        if (nextValue === selectedValue || !availableValues?.includes(nextValue)) return;

        if (uncontrolled) setUncontrolledValue(nextValue);
        onChange?.(nextValue);
      },
      [availableValues, onChange, selectedValue, uncontrolled],
    );

    const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
      onKeyDown?.(event);
      handleRovingKeyDown(event);
    };

    const focusableValue = focusableItemId ?? entryValue;
    const context = useMemo<ContentSwitcherContextValue>(
      () => ({ appearance, dimension, selectedValue, focusableValue, registerItem, updateItem, select }),
      [appearance, dimension, selectedValue, focusableValue, registerItem, updateItem, select],
    );

    return (
      <ContentSwitcherContext.Provider value={context}>
        <StyledContentSwitcher
          {...props}
          ref={mergedRef}
          role="radiogroup"
          data-appearance={appearance}
          data-dimension={dimension}
          data-outlined={outlined && (appearance === 'ghost' || appearance === 'ghostContrast') ? '' : undefined}
          $appearance={appearance}
          $dimension={dimension}
          $adaptive={adaptive}
          $indicator={appearance === 'simple' ? undefined : indicator}
          $trackPadding={appearance === 'flat' ? CONTENT_SWITCHER_DIMENSION_PARAMETERS[dimension].trackPadding : 0}
          onKeyDown={handleKeyDown}
          onFocus={(event) => {
            onFocus?.(event);
            if (!event.defaultPrevented) handleRovingFocus(event);
          }}
          onBlur={(event) => {
            onBlur?.(event);
            handleRovingBlur(event);
          }}
        >
          {children}
        </StyledContentSwitcher>
      </ContentSwitcherContext.Provider>
    );
  },
) as ContentSwitcherCompound;

ContentSwitcher.Item = ContentSwitcherItem;
ContentSwitcher.displayName = 'ContentSwitcher';
