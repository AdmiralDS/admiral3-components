import {
  StaticNotification,
  type StaticNotificationProps,
  type StaticNotificationStatus,
} from '@admiral-ds/admiral3-components';

import { STATIC_NOTIFICATION_STATUSES } from '../constants';

const messages: Record<StaticNotificationStatus, { title: string; content: string }> = {
  info: { title: 'Документ на проверке', content: 'Мы сообщим, когда проверка завершится.' },
  success: { title: 'Документ подписан', content: 'Подписанная копия доступна в архиве.' },
  error: { title: 'Не удалось отправить документ', content: 'Проверьте подключение к сети и повторите попытку.' },
  warning: { title: 'Срок подписи истекает', content: 'Подпишите документ до конца дня.' },
};

export const StaticNotificationStatusesTemplate = (args: StaticNotificationProps) => (
  <div style={{ display: 'grid', gap: 16 }}>
    {STATIC_NOTIFICATION_STATUSES.map((status) => (
      <StaticNotification key={status} showStatusIcon filled {...args} status={status} {...messages[status]} />
    ))}
  </div>
);
