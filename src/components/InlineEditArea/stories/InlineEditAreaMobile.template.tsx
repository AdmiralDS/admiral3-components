import styled from 'styled-components';

import { InlineEditArea } from '@admiral-ds/admiral3-components';

import { StoryDemoContainer, StoryDemoDescription, StoryDemoItem } from '../../stories/StoryContainers';

const DemoItem = styled(StoryDemoItem)`
  inline-size: min(100%, 480px);
`;

export const InlineEditAreaMobileTemplate = () => (
  <StoryDemoContainer>
    <DemoItem>
      <StoryDemoDescription>
        Откройте редактор и измените ширину Canvas. От 640 px ширина редактора составляет 240 px по{' '}
        <code>editWidth</code>. При меньшей ширине Canvas редактор заполняет контейнер.
      </StoryDemoDescription>
      <InlineEditArea
        label="Название"
        defaultValue={
          'Будущее игр никогда не было таким вдохновляющим. Творчество в играх процветает. Новые сервисы позволяют находить больше игр.'
        }
        editWidth={240}
      />
    </DemoItem>
  </StoryDemoContainer>
);
