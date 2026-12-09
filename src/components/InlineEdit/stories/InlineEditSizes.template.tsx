import { InlineEdit } from '@admiral-ds/admiral3-components';

import { StoryDemoContainer, StoryDemoItem } from '../../stories/StoryContainers';
import { INLINE_EDIT_DIMENSIONS } from '../constants';

export const InlineEditSizesTemplate = () => (
  <StoryDemoContainer $direction="column" $gap="16px">
    {INLINE_EDIT_DIMENSIONS.map((dimension) => (
      <StoryDemoItem key={dimension}>
        {dimension !== 'l' && dimension !== 'xl' && (
          <InlineEdit dimension={dimension} defaultValue={`${dimension.toUpperCase()} Regular`} />
        )}
        <InlineEdit dimension={dimension} bold defaultValue={`${dimension.toUpperCase()} Bold`} />
      </StoryDemoItem>
    ))}
  </StoryDemoContainer>
);
