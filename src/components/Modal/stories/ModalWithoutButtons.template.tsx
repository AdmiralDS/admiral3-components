import { useState } from 'react';

import { Button, Modal, ModalContent, type ModalProps } from '@admiral-ds/admiral3-components';

import { StoryDemoContainer, StoryDemoDescription } from '../../stories/StoryContainers';

export const ModalWithoutButtonsTemplate = (props: ModalProps) => {
  const [opened, setOpened] = useState(false);

  return (
    <StoryDemoContainer $direction="column" $gap="24px">
      <StoryDemoDescription>
        В Modal можно не добавлять заголовок и панель действий. В этом случае задайте доступное имя через{' '}
        <code>aria-label</code>, а для закрытия оставьте стандартную кнопку с иконкой.
      </StoryDemoDescription>
      <Button onClick={() => setOpened(true)}>Открыть Modal без заголовка и кнопок</Button>
      {opened && (
        <Modal
          {...props}
          aria-label="Информационное сообщение"
          closeOnEscapeKeyDown
          closeOnOutsideClick
          onClose={() => setOpened(false)}
        >
          <ModalContent>
            Lorem ipsum dolor sit amet, consectetur adipisicing elit. At cupiditate ducimus nisi nulla numquam obcaecati
            quam quasi quod ut veritatis?
          </ModalContent>
        </Modal>
      )}
    </StoryDemoContainer>
  );
};
