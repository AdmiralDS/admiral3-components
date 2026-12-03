import { InlineEdit, type InlineEditProps } from '@admiral-ds/admiral3-components';

import { StoryDemoContainer, StoryDemoItem } from '../../stories/StoryContainers';

export const InlineEditPlaygroundTemplate = (args: InlineEditProps) => (
  <StoryDemoContainer>
    <StoryDemoItem>
      <InlineEdit {...args} />
    </StoryDemoItem>
  </StoryDemoContainer>
);
