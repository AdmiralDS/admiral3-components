import { ContentSwitcher, type ContentSwitcherProps } from '@admiral-ds/admiral3-components';

import { StoryDemoContainer } from '../../stories/StoryContainers';

export const ContentSwitcherAdaptiveTemplate = (args: ContentSwitcherProps) => (
  <StoryDemoContainer $withBackground={false}>
    <ContentSwitcher {...args} adaptive aria-label="Вид данных">
      <ContentSwitcher.Item value="all">Все</ContentSwitcher.Item>
      <ContentSwitcher.Item value="review">На согласовании</ContentSwitcher.Item>
      <ContentSwitcher.Item value="archive" disabled>
        Архив
      </ContentSwitcher.Item>
    </ContentSwitcher>
  </StoryDemoContainer>
);
