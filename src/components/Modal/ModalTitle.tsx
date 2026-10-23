import { useContext } from 'react';

import { ModalContext } from './ModalContext';
import { Title } from './style';

export const ModalTitle: React.FC<React.HTMLAttributes<HTMLHeadingElement>> = ({ children, ...props }) => {
  const { mobile, showCloseIcon } = useContext(ModalContext);
  const asProp = mobile ? 'h6' : 'h5';
  return (
    <Title $mobile={mobile} $showCloseIcon={showCloseIcon} as={asProp} {...props}>
      {children}
    </Title>
  );
};
ModalTitle.displayName = 'ModalTitle';
