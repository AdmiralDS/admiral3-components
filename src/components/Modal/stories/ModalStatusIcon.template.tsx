import { useId, useState } from 'react';

import styled from 'styled-components';

import {
  Button,
  Modal,
  ModalButtonPanel,
  ModalContent,
  ModalStatusIcon,
  ModalTitle,
  type ModalProps,
  type ModalStatusIconType,
} from '@admiral-ds/admiral3-components';

import { StoryDemoContainer, StoryDemoDescription } from '../../stories/StoryContainers';

const Triggers = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
`;

const STATUSES: ModalStatusIconType[] = ['info', 'success', 'warning', 'error'];

export const ModalStatusIconTemplate = (props: ModalProps) => {
  const [opened, setOpened] = useState(false);
  const [status, setStatus] = useState<ModalStatusIconType>('info');
  const titleId = useId();

  const openModal = (nextStatus: ModalStatusIconType) => {
    setStatus(nextStatus);
    setOpened(true);
  };

  return (
    <StoryDemoContainer $direction="column" $gap="24px">
      <StoryDemoDescription>
        Статусные иконки используются в простых текстовых модальных окнах для важных сообщений.
      </StoryDemoDescription>
      <Triggers>
        {STATUSES.map((item) => (
          <Button key={item} appearance="outline" onClick={() => openModal(item)}>
            {item}
          </Button>
        ))}
      </Triggers>
      {opened && (
        <Modal
          {...props}
          aria-labelledby={titleId}
          closeOnEscapeKeyDown
          closeOnOutsideClick
          onClose={() => setOpened(false)}
        >
          <ModalStatusIcon status={status} />
          <ModalTitle id={titleId}>Заголовок модального окна</ModalTitle>
          <ModalContent>
            Экстраполяция расширения Вселенной назад во времени приводит к точке космической сингулярности, вблизи
            которой известные законы физики перестают работать.
          </ModalContent>
          <ModalButtonPanel>
            <Button appearance="solid" colorMode="colored" dimension="m" onClick={() => setOpened(false)}>
              Подтвердить
            </Button>
            <Button appearance="outline" colorMode="colored" dimension="m" onClick={() => setOpened(false)}>
              Отменить
            </Button>
          </ModalButtonPanel>
        </Modal>
      )}
    </StoryDemoContainer>
  );
};
