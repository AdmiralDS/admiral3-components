import { InlineEditArea } from '@admiral-ds/admiral3-components';

import { StoryDemoContainer, StoryDemoDescription, StoryDemoItem } from '../../stories/StoryContainers';
import { INLINE_EDIT_AREA_DIMENSIONS } from '../constants';

const defaultValue =
  'Будущее игр никогда не было таким вдохновляющим. Творчество в играх процветает. Новые сервисы позволяют находить больше игр.';

export const InlineEditAreaSizesTemplate = () => (
  <StoryDemoContainer $direction="column" $gap="16px">
    {INLINE_EDIT_AREA_DIMENSIONS.map((dimension) => (
      <StoryDemoItem key={dimension}>
        {dimension !== 'l' && dimension !== 'xl' && (
          <>
            <StoryDemoDescription>{dimension.toUpperCase()} Regular</StoryDemoDescription>
            <InlineEditArea dimension={dimension} defaultValue={defaultValue} />
          </>
        )}
        <StoryDemoDescription>{dimension.toUpperCase()} Bold</StoryDemoDescription>
        <InlineEditArea dimension={dimension} bold defaultValue={defaultValue} />
      </StoryDemoItem>
    ))}
  </StoryDemoContainer>
);
