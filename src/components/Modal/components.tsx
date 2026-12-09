import { useContext } from 'react';

import {
  ServiceCheckOutline,
  ServiceCloseCircleOutline,
  ServiceErrorOutline,
  ServiceInfoOutline,
} from '@admiral-ds/admiral3-icons';

import { ModalContext } from './ModalContext';
import { ButtonPanel, Content, StatusIconWrapper, Title } from './style';
import type {
  ModalButtonPanelProps,
  ModalContentProps,
  ModalStatusIconProps,
  ModalStatusIconType,
  ModalTitleProps,
} from './types';

const STATUS_ICONS = {
  info: ServiceInfoOutline,
  success: ServiceCheckOutline,
  error: ServiceCloseCircleOutline,
  warning: ServiceErrorOutline,
} satisfies Record<ModalStatusIconType, React.ComponentType<React.SVGProps<SVGSVGElement>>>;

export const ModalTitle = ({ children, ...props }: ModalTitleProps) => {
  const { mobile, showCloseIcon } = useContext(ModalContext);

  return (
    <Title $mobile={mobile} $showCloseIcon={showCloseIcon} {...props}>
      {children}
    </Title>
  );
};

ModalTitle.displayName = 'ModalTitle';

export const ModalContent = ({ children, ...props }: ModalContentProps) => {
  const { mobile } = useContext(ModalContext);

  return (
    <Content $mobile={mobile} {...props}>
      {children}
    </Content>
  );
};

ModalContent.displayName = 'ModalContent';

export const ModalButtonPanel = ({ children, ...props }: ModalButtonPanelProps) => {
  const { mobile } = useContext(ModalContext);

  return (
    <ButtonPanel $mobile={mobile} {...props}>
      {children}
    </ButtonPanel>
  );
};

ModalButtonPanel.displayName = 'ModalButtonPanel';

export const ModalStatusIcon = ({ status, ...props }: ModalStatusIconProps) => {
  const { mobile } = useContext(ModalContext);
  const Icon = STATUS_ICONS[status];

  return (
    <StatusIconWrapper $status={status} $mobile={mobile} {...props}>
      <Icon aria-hidden />
    </StatusIconWrapper>
  );
};

ModalStatusIcon.displayName = 'ModalStatusIcon';
