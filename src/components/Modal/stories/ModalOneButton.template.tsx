import { useId, useState } from 'react';

import {
  Button,
  Modal,
  ModalButtonPanel,
  ModalContent,
  ModalTitle,
  type ModalProps,
} from '@admiral-ds/admiral3-components';

export const ModalOneButtonTemplate = (props: ModalProps) => {
  const [opened, setOpened] = useState(false);
  const titleId = useId();

  return (
    <>
      <Button onClick={() => setOpened(true)}>Открыть Modal с одной кнопкой</Button>
      {opened && (
        <Modal {...props} aria-labelledby={titleId} onClose={() => setOpened(false)}>
          <ModalTitle id={titleId}>Заголовок модального окна</ModalTitle>
          <ModalContent>
            Lorem ipsum dolor sit amet, consectetur adipisicing elit. At cupiditate ducimus nisi nulla numquam obcaecati
            quam quasi quod ut veritatis?
          </ModalContent>
          <ModalButtonPanel>
            <Button appearance="solid" colorMode="colored" dimension="m" onClick={() => setOpened(false)}>
              Подтвердить
            </Button>
          </ModalButtonPanel>
        </Modal>
      )}
    </>
  );
};
