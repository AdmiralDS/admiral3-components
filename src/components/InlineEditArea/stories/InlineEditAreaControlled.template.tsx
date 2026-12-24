import { useState } from 'react';

import { InlineEditArea } from '@admiral-ds/admiral3-components';

import { StoryDemoContainer, StoryDemoItem } from '../../stories/StoryContainers';

export const InlineEditAreaControlledTemplate = () => {
  const [value, setValue] = useState(
    'Будущее игр никогда не было таким вдохновляющим. Творчество в играх процветает. Новые сервисы позволяют находить больше игр.',
  );
  return (
    <StoryDemoContainer>
      <StoryDemoItem>
        <InlineEditArea
          label="Название"
          value={value}
          onSave={setValue}
          description="Черновик сохраняется только после подтверждения"
        />
      </StoryDemoItem>
    </StoryDemoContainer>
  );
};
