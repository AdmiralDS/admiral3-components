import { StaticNotification, type StaticNotificationProps } from '@admiral-ds/admiral3-components';

export const StaticNotificationWithCloseIconTemplate = (args: StaticNotificationProps) => {
  return (
    <StaticNotification
      title="Документ отправлен"
      content="Статус проверки можно отслеживать в разделе «Документы»."
      showStatusIcon
      {...args}
      showCloseIcon
      closeButtonProps={{ 'aria-label': 'Закрыть уведомление' }}
      onClose={() => {
        //eslint-disable-next-line no-console
        console.log('Close!');
      }}
    />
  );
};
