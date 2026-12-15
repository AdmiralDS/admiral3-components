import { StoryDemoContainer, StoryDemoDescription } from '#src/components/stories/StoryContainers';

import { ContentSwitcher, type ContentSwitcherProps } from '@admiral-ds/admiral3-components';

import { CONTENT_SWITCHER_STORY_ITEMS } from './constants';

export const ContentSwitcherPlaygroundTemplate = (args: ContentSwitcherProps) => {
  return (
    <StoryDemoContainer $direction="column" $gap="16px" $withBackground={false}>
      <StoryDemoDescription>
        Компонент используется для управления отображением связанных групп данных или изменения контекста в рамках
        одного экрана.
      </StoryDemoDescription>
      <ContentSwitcher aria-label="Вид данных" {...args}>
        {CONTENT_SWITCHER_STORY_ITEMS.map(({ value, label }) => (
          <ContentSwitcher.Item key={value} value={value} aria-label={label}>
            {label}
          </ContentSwitcher.Item>
        ))}
      </ContentSwitcher>
    </StoryDemoContainer>
  );
};
