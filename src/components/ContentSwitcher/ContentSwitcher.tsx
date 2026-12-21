import { forwardRef, useCallback, useMemo, useState } from 'react';
import type { ForwardRefExoticComponent, PropsWithoutRef, RefAttributes } from 'react';

import { ContentSwitcherAnimate } from './ContentSwitcherAnimate';
import { ContentSwitcherContext, type ContentSwitcherContextValue } from './ContentSwitcherContext';
import { ContentSwitcherItem } from './ContentSwitcherItem';
import { ContentSwitcherSimple } from './ContentSwitcherSimple';
import type { ContentSwitcherProps } from './types';
import { useContentSwitcherFocus } from './useContentSwitcherFocus';

type ContentSwitcherCompound = ForwardRefExoticComponent<
  PropsWithoutRef<ContentSwitcherProps> & RefAttributes<HTMLDivElement>
> & {
  Item: typeof ContentSwitcherItem;
};

/** Переключает режим отображения связанного контента в пределах одного блока. */
export const ContentSwitcher = forwardRef<HTMLDivElement, ContentSwitcherProps>(
  (
    {
      appearance = 'flat',
      dimension = 'm',
      adaptive = false,
      outlined,
      value,
      defaultValue,
      onChange,
      onKeyDown,
      onFocus,
      onBlur,
      children,
      ...props
    },
    ref,
  ) => {
    const [uncontrolledValue, setUncontrolledValue] = useState(defaultValue);
    const uncontrolled = value === undefined;

    const { mergedRef, availableValues, entryValue, focusableValue, registerItem, updateItem, focusHandlers } =
      useContentSwitcherFocus({
        simple: appearance === 'simple',
        preferredValue: uncontrolled ? uncontrolledValue : value,
        forwardedRef: ref,
        children,
        onKeyDown,
        onFocus,
        onBlur,
      });

    const selectedValue = uncontrolled || value === entryValue ? entryValue : undefined;

    if (uncontrolled && availableValues && uncontrolledValue !== selectedValue) setUncontrolledValue(selectedValue);

    const select = useCallback(
      (nextValue: string) => {
        if (nextValue === selectedValue || !availableValues?.includes(nextValue)) return;

        if (uncontrolled) setUncontrolledValue(nextValue);
        onChange?.(nextValue);
      },
      [availableValues, onChange, selectedValue, uncontrolled],
    );

    const context = useMemo<ContentSwitcherContextValue>(
      () => ({ appearance, dimension, selectedValue, focusableValue, registerItem, updateItem, select }),
      [appearance, dimension, selectedValue, focusableValue, registerItem, updateItem, select],
    );
    const containerProps = { ...props, ...focusHandlers, children, adaptive };
    const simpleDimension = dimension === 'l' ? 'm' : dimension;

    return (
      <ContentSwitcherContext.Provider value={context}>
        {appearance === 'simple' ? (
          <ContentSwitcherSimple
            {...containerProps}
            appearance={appearance}
            dimension={simpleDimension}
            ref={mergedRef}
          />
        ) : (
          <ContentSwitcherAnimate
            {...containerProps}
            appearance={appearance}
            outlined={outlined}
            dimension={dimension}
            selectedValue={selectedValue}
            ref={mergedRef}
          />
        )}
      </ContentSwitcherContext.Provider>
    );
  },
) as ContentSwitcherCompound;

ContentSwitcher.Item = ContentSwitcherItem;
ContentSwitcher.displayName = 'ContentSwitcher';
