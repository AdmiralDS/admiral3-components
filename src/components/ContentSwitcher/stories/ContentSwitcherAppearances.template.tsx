import { Fragment } from 'react';

import { ContentSwitcher, type ContentSwitcherProps } from '@admiral-ds/admiral3-components';

import { CONTENT_SWITCHER_APPEARANCE_LABELS, CONTENT_SWITCHER_STORY_ITEMS } from './constants';
import { StoryDemoContainer, StoryDemoDescription } from '../../stories/StoryContainers';
import { CONTENT_SWITCHER_APPEARANCES } from '../constants';

export const ContentSwitcherAppearancesTemplate = (args: ContentSwitcherProps) => (
  <StoryDemoContainer $withBackground={false} $direction="column" $gap="16px">
    {CONTENT_SWITCHER_APPEARANCES.map((appearance) => (
      <Fragment key={appearance}>
        <StoryDemoDescription>{CONTENT_SWITCHER_APPEARANCE_LABELS[appearance]}</StoryDemoDescription>
        <ContentSwitcher
          {...args}
          appearance={appearance}
          aria-label={`Вид данных, ${CONTENT_SWITCHER_APPEARANCE_LABELS[appearance]}`}
        >
          {CONTENT_SWITCHER_STORY_ITEMS.map(({ value, label }) => (
            <ContentSwitcher.Item key={value} value={value}>
              {label}
            </ContentSwitcher.Item>
          ))}
        </ContentSwitcher>
      </Fragment>
    ))}
  </StoryDemoContainer>
);
