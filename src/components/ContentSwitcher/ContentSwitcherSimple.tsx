import { forwardRef } from 'react';

import { StyledContentSwitcherSimple } from './style';
import type { ContentSwitcherSimpleProps } from './types';

export const ContentSwitcherSimple = forwardRef<HTMLDivElement, ContentSwitcherSimpleProps>(
  ({ adaptive, appearance, dimension, ...props }, ref) => (
    <StyledContentSwitcherSimple
      {...props}
      ref={ref}
      role="radiogroup"
      data-appearance={appearance}
      data-dimension={dimension}
      data-outlined={undefined}
      $appearance={appearance}
      $dimension={dimension}
      $adaptive={adaptive}
    />
  ),
);

ContentSwitcherSimple.displayName = 'ContentSwitcherSimple';
