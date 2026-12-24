import { StoryDemoContainer, StoryDemoDescription } from '#src/components/stories/StoryContainers';

import { StaticNotification, type StaticNotificationProps } from '@admiral-ds/admiral3-components';

export const StaticNotificationPlaygroundTemplate = ({ children, ...args }: StaticNotificationProps) => {
  return (
    <StoryDemoContainer $direction="column" $gap="16px" $withBackground={false}>
      <StoryDemoDescription>
        Статичные оповещения показывают важную для пользователя информацию, делая на ней акцент за счет визуального
        акцента. <br />
        Компонент может быть с цветной заливкой или без нее. Можно отключить обводку и включить статусные иконки.
      </StoryDemoDescription>
      <StaticNotification
        title="Заголовок оповещения"
        content="Тут находится текст короткого оповещения"
        showStatusIcon
        {...args}
      />
    </StoryDemoContainer>
  );
};
