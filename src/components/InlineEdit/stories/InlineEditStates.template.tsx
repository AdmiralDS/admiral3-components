import { InlineEdit } from '@admiral-ds/admiral3-components';

import { StoryDemoContainer, StoryDemoDescription, StoryDemoItem } from '../../stories/StoryContainers';

export const InlineEditStatesTemplate = () => (
  <StoryDemoContainer $direction="column" $gap="24px">
    <StoryDemoItem>
      <StoryDemoDescription>Просмотр без лейбла</StoryDemoDescription>
      <InlineEdit defaultValue="Editable text" />
    </StoryDemoItem>
    <StoryDemoItem>
      <StoryDemoDescription>Редактирование без пояснения</StoryDemoDescription>
      <InlineEdit label="Название" defaultValue="Editable text" defaultEditing blurBehavior="keepOpen" />
    </StoryDemoItem>
    <StoryDemoItem>
      <StoryDemoDescription>Редактирование с пояснением</StoryDemoDescription>
      <InlineEdit
        label="Название"
        defaultValue="Editable text"
        defaultEditing
        blurBehavior="keepOpen"
        description="Поясняющий текст"
      />
    </StoryDemoItem>
    <StoryDemoItem>
      <StoryDemoDescription>Ошибка</StoryDemoDescription>
      <InlineEdit
        label="Название"
        defaultValue="Editable text"
        defaultEditing
        blurBehavior="keepOpen"
        status="error"
        description="Проверьте значение"
      />
    </StoryDemoItem>
    <StoryDemoItem>
      <StoryDemoDescription>Успешная проверка</StoryDemoDescription>
      <InlineEdit
        label="Название"
        defaultValue="Editable text"
        defaultEditing
        blurBehavior="keepOpen"
        status="success"
        description="Значение прошло проверку"
      />
    </StoryDemoItem>
    <StoryDemoItem>
      <StoryDemoDescription>Недоступно</StoryDemoDescription>
      <InlineEdit label="Название" defaultValue="Editable text" disabled />
    </StoryDemoItem>
    <StoryDemoItem>
      <StoryDemoDescription>Только чтение</StoryDemoDescription>
      <InlineEdit label="Название" defaultValue="Editable text" readOnly />
    </StoryDemoItem>
    <StoryDemoItem>
      <StoryDemoDescription>Пустое значение</StoryDemoDescription>
      <InlineEdit label="Название" placeholder="Добавить текст" />
    </StoryDemoItem>
  </StoryDemoContainer>
);
