import { useState } from 'react';

import { InlineEdit } from '@admiral-ds/admiral3-components';

import { StoryDemoContainer, StoryDemoItem } from '../../stories/StoryContainers';

export const InlineEditControlledTemplate = () => {
  const [value, setValue] = useState('Editable text');
  return (
    <StoryDemoContainer>
      <StoryDemoItem>
        <InlineEdit
          label="Название"
          value={value}
          onSave={setValue}
          description="Черновик сохраняется только после подтверждения"
        />
      </StoryDemoItem>
    </StoryDemoContainer>
  );
};
