import styled from 'styled-components';

import { inlineEditEditableStyles } from '../_internal/InlineEditAtoms/style';
import type { InlineEditSlotStyleProps, InlineEditStyleProps } from '../_internal/InlineEditAtoms/types';
import { TextArea } from '../TextArea';

export const StyledTextArea = styled(TextArea)<InlineEditStyleProps & InlineEditSlotStyleProps>`
  ${inlineEditEditableStyles}
  &&& {
    ${({ $cssMixin }) => $cssMixin}
  }
`;
