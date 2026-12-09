import { useId, useState } from 'react';

import styled from 'styled-components';

import { Button, Modal, ModalContent, ModalTitle } from '@admiral-ds/admiral3-components';

import { StoryDemoContainer, StoryDemoDescription } from '../../stories/StoryContainers';

const Example = styled(StoryDemoContainer)`
  min-height: 140vh;
  justify-content: flex-start;

  & > p {
    max-inline-size: 800px;
  }
`;

const FixedHeader = styled.div`
  position: fixed;
  inset: 0 0 auto;
  z-index: 1;
  box-sizing: border-box;
  padding: 12px 32px;
  background: var(--admiral-color-neutral-base-1-rest);
  border-bottom: 1px solid var(--admiral-color-neutral-stroke-subtle-rest);
  color: var(--admiral-color-neutral-text-1-rest);
  text-align: right;
  white-space: nowrap;
`;

const HeaderContent = styled.span`
  display: inline-block;
  padding: 4px 8px;
  border-radius: 4px;
  background: var(--admiral-color-primary-base-1-rest);
  color: var(--admiral-color-neutral-text-static-white-1);
`;

const Actions = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
`;

export const ModalScrollLockTemplate = () => {
  const [opened, setOpened] = useState(false);
  const [compensateHeader, setCompensateHeader] = useState(true);
  const titleId = useId();

  return (
    <Example $direction="column" $gap="24px">
      <StoryDemoDescription>
        При открытии Modal скрывает scrollbar страницы и компенсирует освободившееся место через padding-inline-end.
        Полноширинный элемент с <code>position: fixed</code> или <code>position: sticky</code> может не учесть эту
        компенсацию. Добавьте такому элементу helper-класс <code>admiral-scroll-lock-full-width</code>, чтобы его
        содержимое сохранило прежнее выравнивание.
      </StoryDemoDescription>

      <StoryDemoDescription>
        Если целевые браузеры поддерживают свойство <code>{'scrollbar-gutter: stable'}</code>, предпочтите его на
        scroll-контейнере страницы. Оно заранее резервирует место под scrollbar и предотвращает layout shift без
        JavaScript-компенсации.
      </StoryDemoDescription>

      <StoryDemoDescription>
        В macOS scrollbar может отображаться поверх контента и не занимать места в layout. При такой системной настройке
        визуальной разницы между состояниями с helper-классом и без него не будет.
      </StoryDemoDescription>

      <FixedHeader
        className={compensateHeader ? 'admiral-scroll-lock-full-width' : undefined}
        data-testid="fixed-header"
      >
        <HeaderContent>
          Фиксированный заголовок {compensateHeader ? 'с helper-классом' : 'без helper-класса'}
        </HeaderContent>
      </FixedHeader>

      <Actions>
        <Button onClick={() => setOpened(true)}>Открыть Modal</Button>
        <Button appearance="outline" onClick={() => setCompensateHeader((value) => !value)}>
          {compensateHeader ? 'Убрать helper-класс' : 'Добавить helper-класс'}
        </Button>
      </Actions>

      {opened && (
        <Modal
          width={480}
          closeOnEscapeKeyDown
          closeOnOutsideClick
          onClose={() => setOpened(false)}
          aria-labelledby={titleId}
        >
          <ModalTitle id={titleId}>Блокировка прокрутки</ModalTitle>
          <ModalContent>Закройте Modal и переключите helper-класс, чтобы сравнить оба состояния.</ModalContent>
        </Modal>
      )}
    </Example>
  );
};
