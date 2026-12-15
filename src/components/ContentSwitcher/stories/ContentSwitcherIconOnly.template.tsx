import { ContentSwitcher, withTooltip, type ContentSwitcherProps } from '@admiral-ds/admiral3-components';

import { CONTENT_SWITCHER_STORY_ITEMS } from './constants';
import { StoryDemoContainer, StoryDemoDescription } from '../../stories/StoryContainers';

const ContentSwitcherItemWithTooltip = withTooltip(ContentSwitcher.Item);

export const ContentSwitcherIconOnlyTemplate = (args: ContentSwitcherProps) => (
  <StoryDemoContainer $direction="column" $gap="16px" $withBackground={false}>
    <StoryDemoDescription $textAlign="center">
      Подсказка появляется при наведении или фокусе на иконке.
    </StoryDemoDescription>
    <ContentSwitcher {...args} aria-label="Вид данных">
      {CONTENT_SWITCHER_STORY_ITEMS.map(({ value, label, Icon, tooltip }) => (
        <ContentSwitcherItemWithTooltip
          key={value}
          value={value}
          icon={<Icon />}
          aria-label={label}
          renderContent={() => tooltip}
        />
      ))}
    </ContentSwitcher>
  </StoryDemoContainer>
);
