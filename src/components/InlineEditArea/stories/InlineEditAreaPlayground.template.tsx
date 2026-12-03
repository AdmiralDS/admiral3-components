import { InlineEditArea, type InlineEditAreaProps } from '@admiral-ds/admiral3-components';

import { StoryDemoContainer, StoryDemoItem } from '../../stories/StoryContainers';

export const InlineEditAreaPlaygroundTemplate = (args: InlineEditAreaProps) => (
  <StoryDemoContainer>
    <StoryDemoItem>
      <InlineEditArea {...args} />
    </StoryDemoItem>
  </StoryDemoContainer>
);
