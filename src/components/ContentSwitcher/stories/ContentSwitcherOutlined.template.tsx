import { ContentSwitcher } from '@admiral-ds/admiral3-components';

import { CONTENT_SWITCHER_STORY_ITEMS } from './constants';
import { StoryDemoContainer, StoryDemoDescription, StoryDemoSample } from '../../stories/StoryContainers';

const appearances = ['ghost', 'ghostContrast'] as const;

export const ContentSwitcherOutlinedTemplate = () => (
  <StoryDemoContainer $direction="column" $gap="24px" $withBackground={false}>
    <StoryDemoDescription>
      Опционально можно включить обводку в вариантах <code>ghost</code> и <code>ghostContrast</code>.
    </StoryDemoDescription>
    {appearances.map((appearance) => (
      <StoryDemoSample key={appearance}>
        <StoryDemoDescription>{appearance}</StoryDemoDescription>
        <ContentSwitcher appearance={appearance} outlined={true} aria-label={appearance}>
          {CONTENT_SWITCHER_STORY_ITEMS.map(({ value, label }) => (
            <ContentSwitcher.Item key={value} value={value}>
              {label}
            </ContentSwitcher.Item>
          ))}
        </ContentSwitcher>
      </StoryDemoSample>
    ))}
  </StoryDemoContainer>
);
