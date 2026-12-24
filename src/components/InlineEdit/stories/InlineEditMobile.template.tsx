import styled from 'styled-components';

import { InlineEdit } from '@admiral-ds/admiral3-components';

import { StoryDemoContainer, StoryDemoDescription, StoryDemoItem } from '../../stories/StoryContainers';

const DemoItem = styled(StoryDemoItem)`
  inline-size: min(100%, 480px);
`;

export const InlineEditMobileTemplate = () => (
  <StoryDemoContainer>
    <DemoItem>
      <StoryDemoDescription>
        Откройте редактор и измените ширину Canvas. От 640 px ширина редактора составляет 240 px по{' '}
        <code>editWidth</code>. При меньшей ширине Canvas редактор заполняет контейнер.
      </StoryDemoDescription>
      <InlineEdit label="Название" defaultValue="Editable text" editWidth={240} />
    </DemoItem>
  </StoryDemoContainer>
);
