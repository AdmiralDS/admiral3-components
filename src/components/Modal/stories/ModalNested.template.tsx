import { useId, useState } from 'react';

import {
  Button,
  Modal,
  ModalButtonPanel,
  ModalContent,
  ModalTitle,
  type ModalProps,
} from '@admiral-ds/admiral3-components';

import { StoryDemoContainer, StoryDemoDescription } from '../../stories/StoryContainers';

export const ModalNestedTemplate = (props: ModalProps) => {
  const [opened, setOpened] = useState(false);
  const [nestedOpened, setNestedOpened] = useState(false);
  const titleId = useId();
  const nestedTitleId = useId();

  const closeModal = () => {
    setNestedOpened(false);
    setOpened(false);
  };

  return (
    <StoryDemoContainer $direction="column" $gap="24px">
      <StoryDemoDescription>
        Modal может открыть другое модальное окно. Пока вложенный Modal открыт, управление фокусом и закрытие по Escape
        относятся к нему; после закрытия фокус возвращается в родительский Modal.
      </StoryDemoDescription>
      <Button onClick={() => setOpened(true)}>Открыть Modal</Button>
      {opened && (
        <Modal {...props} aria-labelledby={titleId} closeOnEscapeKeyDown closeOnOutsideClick onClose={closeModal}>
          <ModalTitle id={titleId}>Родительское модальное окно</ModalTitle>
          <ModalContent>Из этого окна можно открыть вложенный Modal.</ModalContent>
          <ModalButtonPanel>
            <Button appearance="solid" colorMode="colored" dimension="m" onClick={() => setNestedOpened(true)}>
              Открыть вложенный Modal
            </Button>
          </ModalButtonPanel>
          {nestedOpened && (
            <Modal
              {...props}
              aria-labelledby={nestedTitleId}
              closeOnEscapeKeyDown
              closeOnOutsideClick
              onClose={() => setNestedOpened(false)}
            >
              <ModalTitle id={nestedTitleId}>Вложенное модальное окно</ModalTitle>
              <ModalContent>У каждого Modal есть собственный идентификатор заголовка и доступное имя.</ModalContent>
            </Modal>
          )}
        </Modal>
      )}
    </StoryDemoContainer>
  );
};
