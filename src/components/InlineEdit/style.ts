import styled from 'styled-components';

import { inlineEditEditableStyles } from '../_internal/InlineEditAtoms/style';
import type { InlineEditSlotStyleProps, InlineEditStyleProps } from '../_internal/InlineEditAtoms/types';
import { Input } from '../Input';

export const StyledInput = styled(Input)<InlineEditStyleProps & InlineEditSlotStyleProps>`
  ${inlineEditEditableStyles}
  &&& {
    ${({ $cssMixin }) => $cssMixin}
  }
`;
