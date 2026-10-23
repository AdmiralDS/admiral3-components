import { useContext } from 'react';

import {
  ServiceCheckOutline,
  ServiceCloseCircleOutline,
  ServiceErrorOutline,
  ServiceInfoOutline,
} from '@admiral-ds/admiral3-icons';

import { ModalContext } from './ModalContext';
import { StatusIconWrapper } from './style';
import type { ModalStatusIconProps, ModalStatusIconType } from './types';

const STATUS_ICONS = {
  information: ServiceInfoOutline,
  success: ServiceCheckOutline,
  warning: ServiceErrorOutline,
  danger: ServiceCloseCircleOutline,
} satisfies Record<ModalStatusIconType, React.ComponentType<React.SVGProps<SVGSVGElement>>>;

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
