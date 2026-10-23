import { useContext } from 'react';

import { ModalContext } from './ModalContext';
import { ButtonPanel } from './style';

export const ModalButtonPanel = ({ children, ...props }: React.ComponentPropsWithoutRef<'div'>) => {
  const { mobile } = useContext(ModalContext);

  return (
    <ButtonPanel $mobile={mobile} {...props}>
      {children}
    </ButtonPanel>
  );
};

ModalButtonPanel.displayName = 'ModalButtonPanel';
