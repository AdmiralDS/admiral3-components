import { Fragment } from 'react';

import { ContentSwitcher, type ContentSwitcherProps } from '@admiral-ds/admiral3-components';

import { CONTENT_SWITCHER_STORY_ITEMS } from './constants';
import { StoryDemoContainer, StoryDemoDescription } from '../../stories/StoryContainers';
import { CONTENT_SWITCHER_DIMENSIONS } from '../constants';

export const ContentSwitcherDimensionsTemplate = (args: ContentSwitcherProps) => (
  <StoryDemoContainer $withBackground={false} $direction="column" $gap="16px">
    {CONTENT_SWITCHER_DIMENSIONS.map((dimension) => (
      <Fragment key={dimension}>
        <StoryDemoDescription>{dimension.toUpperCase()}</StoryDemoDescription>
        <ContentSwitcher {...args} dimension={dimension} aria-label={`Размер ${dimension.toUpperCase()}`}>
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
