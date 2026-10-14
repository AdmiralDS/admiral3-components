import styled from 'styled-components';

import { MODAL_DIMENSION_PARAMETERS } from './constants';
import type { StyledModalProps } from './types';

export const StyledModal = styled.div<StyledModalProps>`
  box-sizing: border-box;
  display: inline-flex;
  min-height: ${({ $dimension }) => MODAL_DIMENSION_PARAMETERS[$dimension].minHeight}px;
  align-items: center;
`;
