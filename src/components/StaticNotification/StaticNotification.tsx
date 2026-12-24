import { forwardRef } from 'react';
import type { ForwardRefExoticComponent, PropsWithoutRef, RefAttributes } from 'react';

import { ServiceCheckSolid, ServiceCloseSolid, ServiceErrorSolid, ServiceInfoSolid } from '@admiral-ds/admiral3-icons';

import { ButtonPanelStyled, ContentStyled, IconWrapper, TitleStyled, Wrapper, WrapperContent } from './style';
import type { StaticNotificationProps, StaticNotificationStatus } from './types';
import { CloseIconPlacementButton } from '../_internal/IconPlacement';

type StaticNotificationCompound = ForwardRefExoticComponent<
  PropsWithoutRef<StaticNotificationProps> & RefAttributes<HTMLDivElement>
> & {
  Title: typeof TitleStyled;
  Content: typeof ContentStyled;
  ButtonPanel: typeof ButtonPanelStyled;
};

const getIcon = (status: StaticNotificationStatus) => {
  switch (status) {
    case 'success':
      return <ServiceCheckSolid />;
    case 'error':
      return <ServiceCloseSolid />;
    case 'warning':
      return <ServiceErrorSolid />;
    case 'info':
    default:
      return <ServiceInfoSolid />;
  }
};

export const StaticNotification = forwardRef<HTMLDivElement, StaticNotificationProps>(
  (
    {
      children,
      outlined = true,
      status = 'info',
      filled = false,
      showCloseIcon = false,
      showStatusIcon = false,
      onClose,
      closeButtonProps,
      title,
      content,
      ...props
    },
    ref,
  ) => {
    const NotificationIcon = getIcon(status);

    return (
      <Wrapper $outlined={outlined} $status={status} $filled={filled} ref={ref} {...props}>
        {showStatusIcon && <IconWrapper $status={status}>{NotificationIcon}</IconWrapper>}
        <WrapperContent>
          {title || content ? (
            <>
              <TitleStyled>{title}</TitleStyled>
              <ContentStyled>{content}</ContentStyled>
            </>
          ) : (
            children
          )}
        </WrapperContent>
        {showCloseIcon && (
          <CloseIconPlacementButton onClick={onClose} dimension="s" colorMode="neutral" {...closeButtonProps} />
        )}
      </Wrapper>
    );
  },
) as StaticNotificationCompound;

StaticNotification.Title = TitleStyled;
StaticNotification.Content = ContentStyled;
StaticNotification.ButtonPanel = ButtonPanelStyled;
StaticNotification.displayName = 'StaticNotification';
