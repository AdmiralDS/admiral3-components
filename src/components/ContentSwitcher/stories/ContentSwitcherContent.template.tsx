import { ContentSwitcher, type ContentSwitcherProps } from '@admiral-ds/admiral3-components';

import { CONTENT_SWITCHER_STORY_ITEMS } from './constants';
import { StoryDemoContainer } from '../../stories/StoryContainers';

export const ContentSwitcherContentTemplate = (args: ContentSwitcherProps) => (
  <StoryDemoContainer $withBackground={false}>
    <ContentSwitcher {...args} aria-label="Вид данных">
      {CONTENT_SWITCHER_STORY_ITEMS.map(({ value, label, badge, Icon }) => (
        <ContentSwitcher.Item key={value} value={value} aria-label={label} badge={badge} icon={<Icon />}>
          {label}
        </ContentSwitcher.Item>
      ))}
    </ContentSwitcher>
  </StoryDemoContainer>
);
