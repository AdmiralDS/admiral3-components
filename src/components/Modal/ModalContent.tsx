import { useContext } from 'react';

import { ModalContext } from './ModalContext';
import { Content } from './style';
import type { ModalContentProps } from './types';

export const ModalContent = ({ children, ...props }: ModalContentProps) => {
  const { mobile } = useContext(ModalContext);

  return (
    <Content $mobile={mobile} {...props}>
      {children}
    </Content>
  );
};

ModalContent.displayName = 'ModalContent';
