import { forwardRef } from 'react';

import { StyledModal } from './style';
import type { ModalProps } from './types';

/** Modal primitive component. */
export const Modal = forwardRef<HTMLDivElement, ModalProps>(
  ({ children, dimension = 'm', ...props }, ref) => {
    return (
      <StyledModal ref={ref} {...props} $dimension={dimension}>
        {children}
      </StyledModal>
    );
  },
);

Modal.displayName = 'Modal';
