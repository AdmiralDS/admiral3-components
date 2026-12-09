import { InlineEditArea } from '@admiral-ds/admiral3-components';

import { StoryDemoContainer, StoryDemoDescription, StoryDemoItem } from '../../stories/StoryContainers';

const defaultValue =
  'Будущее игр никогда не было таким вдохновляющим. Творчество в играх процветает. Новые сервисы позволяют находить больше игр.';

export const InlineEditAreaStatesTemplate = () => (
  <StoryDemoContainer $direction="column" $gap="24px">
    <StoryDemoItem>
      <StoryDemoDescription>Просмотр без лейбла</StoryDemoDescription>
      <InlineEditArea defaultValue={defaultValue} />
    </StoryDemoItem>
    <StoryDemoItem>
      <StoryDemoDescription>Редактирование без пояснения</StoryDemoDescription>
      <InlineEditArea label="Название" defaultValue={defaultValue} defaultEditing blurBehavior="keepOpen" />
    </StoryDemoItem>
    <StoryDemoItem>
      <StoryDemoDescription>Редактирование с пояснением</StoryDemoDescription>
      <InlineEditArea
        label="Название"
        defaultValue={defaultValue}
        defaultEditing
        blurBehavior="keepOpen"
        description="Поясняющий текст"
      />
    </StoryDemoItem>
    <StoryDemoItem>
      <StoryDemoDescription>Ошибка</StoryDemoDescription>
      <InlineEditArea
        label="Название"
        defaultValue={defaultValue}
        defaultEditing
        blurBehavior="keepOpen"
        status="error"
        description="Проверьте значение"
      />
    </StoryDemoItem>
    <StoryDemoItem>
      <StoryDemoDescription>Успешная проверка</StoryDemoDescription>
      <InlineEditArea
        label="Название"
        defaultValue={defaultValue}
        defaultEditing
        blurBehavior="keepOpen"
        status="success"
        description="Значение прошло проверку"
      />
    </StoryDemoItem>
    <StoryDemoItem>
      <StoryDemoDescription>Недоступно</StoryDemoDescription>
      <InlineEditArea label="Название" defaultValue={defaultValue} disabled />
    </StoryDemoItem>
    <StoryDemoItem>
      <StoryDemoDescription>Только чтение</StoryDemoDescription>
      <InlineEditArea label="Название" defaultValue={defaultValue} readOnly />
    </StoryDemoItem>
    <StoryDemoItem>
      <StoryDemoDescription>Пустое значение</StoryDemoDescription>
      <InlineEditArea label="Название" placeholder="Добавить текст" />
    </StoryDemoItem>
  </StoryDemoContainer>
);
