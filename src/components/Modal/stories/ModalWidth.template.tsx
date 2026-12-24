import { useId, useState } from 'react';

import styled from 'styled-components';

import { Button, Modal, ModalContent, ModalTitle, type ModalProps } from '@admiral-ds/admiral3-components';

import { StoryDemoContainer, StoryDemoDescription } from '../../stories/StoryContainers';

const Actions = styled.div`
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 12px;
`;

export const ModalWidthTemplate = (props: ModalProps) => {
  const [width, setWidth] = useState<number | string>();
  const titleId = useId();

  return (
    <StoryDemoContainer $direction="column" $gap="24px">
      <StoryDemoDescription>
        Ширина модального окна настраивается через параметр <code>width</code>. Можно передать число — оно будет
        интерпретировано как значение в пикселях — или строку с любой допустимой CSS-единицей измерения. Максимальная
        ширина Modal ограничена шириной области просмотра.
      </StoryDemoDescription>
      <Actions>
        <Button onClick={() => setWidth(400)}>Открыть Modal шириной 400 px</Button>
        <Button onClick={() => setWidth(560)}>Открыть Modal шириной 560 px</Button>
        <Button onClick={() => setWidth('80vw')}>Открыть Modal шириной 80vw</Button>
      </Actions>
      {width !== undefined && (
        <Modal {...props} width={width} aria-labelledby={titleId} onClose={() => setWidth(undefined)}>
          <ModalTitle id={titleId}>Настраиваемая ширина</ModalTitle>
          <ModalContent>
            Текущая ширина: <code>{typeof width === 'number' ? `${width}px` : width}</code>
          </ModalContent>
        </Modal>
      )}
    </StoryDemoContainer>
  );
};
