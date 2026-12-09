import { useId, useState } from 'react';

import {
  Modal,
  ModalTitle,
  ModalContent,
  ModalButtonPanel,
  Button,
  type ModalProps,
} from '@admiral-ds/admiral3-components';

type Props = {
  onYesClick: () => void;
  onNoClick: () => void;
};

const ModalForm = ({ onYesClick, onNoClick }: Props) => {
  return (
    <>
      <ModalContent>
        Lorem ipsum dolor sit amet, consectetur adipisicing elit. At cupiditate ducimus nisi nulla numquam obcaecati
        quam quasi quod ut veritatis?
      </ModalContent>
      <ModalButtonPanel>
        <Button appearance="solid" colorMode="colored" dimension="m" onClick={() => onYesClick()}>
          Подтвердить
        </Button>
        <Button appearance="outline" colorMode="colored" dimension="m" onClick={onNoClick}>
          Отменить
        </Button>
      </ModalButtonPanel>
    </>
  );
};

export const ModalPlaygroundTemplate = (props: ModalProps) => {
  const [opened, setOpened] = useState(false);
  const titleId = useId();

  return (
    <>
      <Button onClick={() => setOpened(true)}>Открыть Modal с двумя кнопками</Button>
      {opened && (
        <Modal
          {...props}
          onClose={() => {
            setOpened(false);
          }}
          aria-labelledby={titleId}
          // closeButtonProps={closeButtonProps}
        >
          <ModalTitle id={titleId}>Заголовок модального окна</ModalTitle>
          <ModalForm
            onYesClick={() => {
              setOpened(false);
            }}
            onNoClick={() => setOpened(false)}
          />
        </Modal>
      )}
    </>
  );
};
