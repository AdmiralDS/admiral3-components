import { css } from 'styled-components';

import { flatColors } from './colors';
import type { ButtonColorMode } from '../types';

export const flatAppearanceMixin = css<{ $buttonGroup?: boolean; $colorMode: ButtonColorMode }>`
  background-color: ${(p) => flatColors[p.$colorMode].background};
  color: ${(p) => flatColors[p.$colorMode].color};
  &&& svg:not([data-spinner-icon]) {
    color: ${(p) => flatColors[p.$colorMode].iconColor};
  }

  &&&:hover:not(:disabled):not([aria-disabled]) {
    background-color: ${(p) => flatColors[p.$colorMode].backgroundHover};
  }

  &&&:active:not(:disabled):not([aria-disabled]) {
    background-color: ${(p) => flatColors[p.$colorMode].backgroundPress};
  }

  &&&&[data-appearance~='disabled'],
  &&&:disabled {
    background-color: ${(p) =>
      (p.$buttonGroup ? flatColors[p.$colorMode].background : flatColors[p.$colorMode].backgroundDisabled)(p)};
    color: ${(p) => flatColors[p.$colorMode].colorDisabled};
    &&& svg:not([data-spinner-icon]) {
      color: ${(p) => flatColors[p.$colorMode].colorDisabled};
    }
  }
`;
