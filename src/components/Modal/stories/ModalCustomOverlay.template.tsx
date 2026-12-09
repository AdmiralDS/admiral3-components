import { useId, useState } from 'react';

import { css } from 'styled-components';

import { Button, Modal, ModalContent, ModalTitle, type ModalProps } from '@admiral-ds/admiral3-components';

import { StoryDemoContainer, StoryDemoDescription } from '../../stories/StoryContainers';

const overlayMixin = css`
  background-color: #ffdddd;
`;

export const ModalCustomOverlayTemplate = (props: ModalProps) => {
  const [opened, setOpened] = useState(false);
  const titleId = useId();

  return (
    <StoryDemoContainer $direction="column" $gap="24px">
      <StoryDemoDescription>
        Подложку модального окна можно настроить через <code>overlayStyles</code>: передать CSS-миксин, класс или
        inline-стили.
      </StoryDemoDescription>
      <Button onClick={() => setOpened(true)}>Открыть Modal с настраиваемой подложкой</Button>
      {opened && (
        <Modal
          {...props}
          aria-labelledby={titleId}
          overlayStyles={{ cssMixin: overlayMixin }}
          onClose={() => setOpened(false)}
        >
          <ModalTitle id={titleId}>Заголовок модального окна</ModalTitle>
          <ModalContent>
            Lorem ipsum dolor sit amet, consectetur adipisicing elit. At cupiditate ducimus nisi nulla numquam obcaecati
            quam quasi quod ut veritatis?
          </ModalContent>
        </Modal>
      )}
    </StoryDemoContainer>
  );
};
