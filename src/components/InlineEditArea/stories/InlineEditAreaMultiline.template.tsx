import styled from 'styled-components';

import { InlineEditArea } from '@admiral-ds/admiral3-components';

import { StoryDemoContainer, StoryDemoDescription, StoryDemoItem } from '../../stories/StoryContainers';

const DemoItem = styled(StoryDemoItem)`
  inline-size: min(100%, 480px);
`;

export const InlineEditAreaMultilineTemplate = () => (
  <StoryDemoContainer>
    <DemoItem>
      <StoryDemoDescription>
        Добавьте несколько строк клавишей Enter. Поле растёт до пяти строк, затем прокручивается. Для сохранения нажмите
        Ctrl/Cmd+Enter.
      </StoryDemoDescription>
      <InlineEditArea
        label="Описание"
        defaultValue={
          'Будущее игр никогда не было таким вдохновляющим. Творчество в играх процветает. Новые сервисы позволяют находить больше игр.'
        }
        minRows={2}
        maxRows={5}
      />
    </DemoItem>
  </StoryDemoContainer>
);
