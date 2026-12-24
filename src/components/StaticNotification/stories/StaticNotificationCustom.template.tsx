import { Button, StaticNotification, type StaticNotificationProps } from '@admiral-ds/admiral3-components';

export const StaticNotificationCustomTemplate = (args: StaticNotificationProps) => {
  return (
    <StaticNotification showStatusIcon showCloseIcon {...args}>
      <StaticNotification.Title>Изменения сохранены</StaticNotification.Title>
      <StaticNotification.Content>Новая версия документа доступна в истории.</StaticNotification.Content>
      <StaticNotification.ButtonPanel>
        <Button dimension="s">Открыть историю</Button>
      </StaticNotification.ButtonPanel>
    </StaticNotification>
  );
};
