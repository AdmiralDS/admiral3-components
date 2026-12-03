import { InlineEdit } from '@admiral-ds/admiral3-components';

import { StoryDemoContainer, StoryDemoDescription, StoryDemoItem } from '../../stories/StoryContainers';

export const InlineEditKeyboardNavigationTemplate = () => (
  <StoryDemoContainer $direction="column" $gap="16px">
    <StoryDemoDescription>
      Нажмите Tab, чтобы перевести фокус на карандаш. Откройте редактор клавишей Enter или Space. Каретка встанет в
      конец текста. Мышью редактор также можно открыть кликом по тексту.
    </StoryDemoDescription>
    <StoryDemoDescription>
      Enter или Ctrl/Cmd+Enter сохраняет черновик. Tab переводит фокус на «Сохранить», затем на «Отменить». У поля
      остаётся видимая рамка, каретка исчезает. Escape отменяет правку и возвращает фокус на карандаш.
    </StoryDemoDescription>
    <StoryDemoItem>
      <InlineEdit label="Название" defaultValue="Editable text" />
    </StoryDemoItem>
  </StoryDemoContainer>
);
