import { InlineEditArea } from '@admiral-ds/admiral3-components';

import { StoryDemoContainer, StoryDemoDescription, StoryDemoItem } from '../../stories/StoryContainers';

export const InlineEditAreaKeyboardNavigationTemplate = () => (
  <StoryDemoContainer $direction="column" $gap="16px">
    <StoryDemoDescription>
      Нажмите Tab, чтобы перевести фокус на карандаш. Откройте редактор клавишей Enter или Space. Каретка встанет в
      конец текста. Мышью редактор также можно открыть кликом по тексту.
    </StoryDemoDescription>
    <StoryDemoDescription>
      Enter добавляет строку. Ctrl/Cmd+Enter сохраняет черновик. Tab переводит фокус на «Сохранить», затем на
      «Отменить». У поля остаётся видимая рамка, каретка исчезает. Escape отменяет правку и возвращает фокус на
      карандаш.
    </StoryDemoDescription>
    <StoryDemoItem>
      <InlineEditArea
        label="Название"
        defaultValue={
          'Будущее игр никогда не было таким вдохновляющим. Творчество в играх процветает. Новые сервисы позволяют находить больше игр.'
        }
      />
    </StoryDemoItem>
  </StoryDemoContainer>
);
