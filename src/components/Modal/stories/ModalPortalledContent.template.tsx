import { useId, useState } from 'react';

import styled from 'styled-components';

import {
  Button,
  Hint,
  Modal,
  ModalContent,
  ModalTitle,
  type ModalProps,
  useHint,
} from '@admiral-ds/admiral3-components';

import { StoryDemoContainer, StoryDemoDescription } from '../../stories/StoryContainers';

const ActivationResult = styled.output`
  display: block;
  margin-top: 16px;
`;

export const ModalPortalledContentTemplate = (props: ModalProps) => {
  const [opened, setOpened] = useState(false);
  const [activationCount, setActivationCount] = useState(0);
  const hint = useHint<HTMLButtonElement>({ triggerMode: 'click' });
  const titleId = useId();

  return (
    <StoryDemoContainer $direction="column" $gap="24px">
      <StoryDemoDescription>
        Пример демонстрирует работу портального компонента внутри Modal. В качестве такого компонента используется Hint.
        Несмотря на рендеринг в общем портальном слое, он остаётся логически вложенным в Modal: с ним можно
        взаимодействовать, не нарушая управление фокусом и обработку клавиатуры. Первое нажатие Escape закрывает Hint,
        второе — Modal.
      </StoryDemoDescription>
      <Button onClick={() => setOpened(true)}>Открыть Modal с Hint</Button>
      {opened && (
        <Modal {...props} aria-labelledby={titleId} closeOnEscapeKeyDown onClose={() => setOpened(false)}>
          <ModalTitle id={titleId}>Modal с портальным содержимым</ModalTitle>
          <ModalContent>
            <Button {...hint.triggerProps}>Открыть Hint</Button>
            {hint.isVisible && (
              <Hint
                {...hint.hintProps}
                closeButtonProps={{ 'aria-label': 'Закрыть Hint' }}
                hintStyles={{ style: { width: 280 } }}
                onKeyDown={(event) => {
                  if (event.key === 'Escape') event.preventDefault();
                }}
                showCloseIcon
              >
                <p>Hint логически вложен в Modal и перенесён в общий портальный слой.</p>
                <Button dimension="xs" onClick={() => setActivationCount((count) => count + 1)}>
                  Выполнить действие
                </Button>
              </Hint>
            )}
            <ActivationResult aria-live="polite">Действие в Hint выполнено: {activationCount}</ActivationResult>
          </ModalContent>
        </Modal>
      )}
    </StoryDemoContainer>
  );
};
