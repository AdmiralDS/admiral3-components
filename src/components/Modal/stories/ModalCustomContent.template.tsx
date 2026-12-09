import { useId, useState } from 'react';

import styled from 'styled-components';

import { Button, Modal, type ModalProps } from '@admiral-ds/admiral3-components';

const CustomTitle = styled.h2`
  margin: 0 32px 16px 0;
`;

const Actions = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
  margin-top: 40px;
`;

export const ModalCustomContentTemplate = (props: ModalProps) => {
  const [opened, setOpened] = useState(false);
  const titleId = useId();

  return (
    <>
      <Button onClick={() => setOpened(true)}>Открыть Modal с произвольным содержимым</Button>
      {opened && (
        <Modal {...props} aria-labelledby={titleId} onClose={() => setOpened(false)}>
          <CustomTitle id={titleId}>Пользовательский заголовок</CustomTitle>
          <i>
            Modal может содержать произвольную разметку. Пользовательский заголовок связывается с диалогом так же, как
            ModalTitle.
          </i>
          <Actions>
            <Button onClick={() => setOpened(false)}>Первая кнопка</Button>
            <Button onClick={() => setOpened(false)}>Вторая кнопка</Button>
            <Button onClick={() => setOpened(false)}>Третья кнопка</Button>
          </Actions>
        </Modal>
      )}
    </>
  );
};
