import type { HTMLAttributes } from 'react';

import type { STATIC_NOTIFICATION_STATUSES } from './constants';
import type { IconPlacementProps } from '../_internal/IconPlacement';

export type StaticNotificationStatus = (typeof STATIC_NOTIFICATION_STATUSES)[number];

export interface StaticNotificationProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
  /** Заголовок компонента */
  title?: string;
  /** Контент компонента */
  content?: string;
  /** Статус, определяющий цветовое оформление StaticNotification. Значение по умолчанию 'info'. */
  status?: StaticNotificationStatus;
  /** Показать обводку notification */
  outlined?: boolean;
  /** Включить фоновое отображение статуса  */
  filled?: boolean;
  /** Закрытие notification */
  onClose?: () => void;
  /** Отображает статусную иконку */
  showStatusIcon?: boolean;
  /** Отображает внутри компонента кнопку с иконкой закрытия. */
  showCloseIcon?: boolean;
  /** Props кнопки закрытия. */
  closeButtonProps?: IconPlacementProps;
}

export interface StyledStaticNotificationProps {
  $status: StaticNotificationStatus;
  $outlined: boolean;
  $filled: boolean;
}
