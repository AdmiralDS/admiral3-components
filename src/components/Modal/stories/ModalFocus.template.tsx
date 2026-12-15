import { useId, useRef, useState } from 'react';

import styled from 'styled-components';

import {
  Button,
  Modal,
  ModalButtonPanel,
  ModalContent,
  ModalTitle,
  type ModalProps,
} from '@admiral-ds/admiral3-components';

import { StoryDemoContainer, StoryDemoDescription } from '../../stories/StoryContainers';

const Actions = styled.div`
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 12px;
`;

type FocusMode = 'default' | 'initial' | 'custom' | 'prevent';

export const ModalFocusTemplate = (props: ModalProps) => {
  const [mode, setMode] = useState<FocusMode>();
  const initialFocusRef = useRef<HTMLButtonElement>(null);
  const restoreFocusRef = useRef<HTMLButtonElement>(null);
  const titleId = useId();

  const closeModal = () => setMode(undefined);

  return (
    <StoryDemoContainer $direction="column" $gap="24px">
      <StoryDemoDescription>
        По умолчанию при открытии фокус устанавливается на сам Modal. Если начальный фокус нужно перенести на конкретный
        интерактивный элемент, передайте ссылку на него через <code>initialFocusRef</code>. После закрытия фокус обычно
        возвращается на кнопку, открывшую окно; <code>restoreFocusRef</code> задаёт другую цель, а{' '}
        <code>preventFocusRestore</code> отключает восстановление. Для проверки закройте Modal и посмотрите, какой
        элемент получил фокус.
      </StoryDemoDescription>
      <Actions>
        <Button onClick={() => setMode('default')}>Открыть с обычным возвратом фокуса</Button>
        <Button onClick={() => setMode('initial')}>Открыть с заданным начальным фокусом</Button>
        <Button onClick={() => setMode('custom')}>Открыть с заданным возвратом фокуса</Button>
        <Button onClick={() => setMode('prevent')}>Открыть без возврата фокуса</Button>
        <Button ref={restoreFocusRef}>Заданная цель возврата</Button>
      </Actions>

      {mode && (
        <Modal
          {...props}
          aria-labelledby={titleId}
          closeOnEscapeKeyDown
          initialFocusRef={mode === 'default' ? undefined : initialFocusRef}
          restoreFocusRef={mode === 'custom' ? restoreFocusRef : undefined}
          preventFocusRestore={mode === 'prevent'}
          onClose={closeModal}
        >
          <ModalTitle id={titleId}>Управление фокусом</ModalTitle>
          <ModalContent>
            Фокус устанавливается на предпочтительное действие и остаётся внутри верхнего Modal.
          </ModalContent>
          <ModalButtonPanel>
            <Button ref={initialFocusRef} appearance="solid" colorMode="colored" dimension="m">
              Предпочтительное действие
            </Button>
            <Button appearance="outline" colorMode="colored" dimension="m" onClick={closeModal}>
              Закрыть
            </Button>
          </ModalButtonPanel>
        </Modal>
      )}
    </StoryDemoContainer>
  );
};
