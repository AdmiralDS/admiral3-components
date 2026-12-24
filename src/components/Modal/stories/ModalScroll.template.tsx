import { useId, useState } from 'react';

import {
  Button,
  CheckBox,
  Modal,
  ModalButtonPanel,
  ModalContent,
  ModalTitle,
  type ModalProps,
} from '@admiral-ds/admiral3-components';

const PARAGRAPH = `Lorem ipsum dolor sit amet, consectetur adipisicing elit. At cupiditate ducimus nisi nulla numquam
obcaecati quam quasi quod ut veritatis.`;

export const ModalScrollTemplate = (props: ModalProps) => {
  const [opened, setOpened] = useState(false);
  const titleId = useId();

  return (
    <>
      <Button onClick={() => setOpened(true)}>Открыть Modal с прокручиваемым содержимым</Button>
      {opened && (
        <Modal {...props} aria-labelledby={titleId} onClose={() => setOpened(false)}>
          <ModalTitle id={titleId}>Заголовок модального окна</ModalTitle>
          <ModalContent data-testid="modal-scroll-content">
            <CheckBox>Lorem ipsum dolor</CheckBox>
            {Array.from({ length: 10 }, (_, index) => (
              <p key={index}>{PARAGRAPH}</p>
            ))}
            {Array.from({ length: 5 }, (_, index) => (
              <p key={index}>{PARAGRAPH}</p>
            ))}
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
    </>
  );
};
