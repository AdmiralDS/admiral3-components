import { useState } from 'react';

import { InlineEdit, type InlineEditProps } from '@admiral-ds/admiral3-components';

import { StoryDemoContainer, StoryDemoDescription, StoryDemoItem } from '../../stories/StoryContainers';

type BlurBehavior = NonNullable<InlineEditProps['blurBehavior']>;
type InvalidBlurBehavior = NonNullable<InlineEditProps['invalidBlurBehavior']>;

export const InlineEditBlurBehaviorTemplate = () => {
  const [blurBehavior, setBlurBehavior] = useState<BlurBehavior>('save');
  const [invalidBlurBehavior, setInvalidBlurBehavior] = useState<InvalidBlurBehavior>('keepOpen');

  return (
    <StoryDemoContainer>
      <StoryDemoItem>
        <StoryDemoDescription>
          Чтобы проверить автосохранение при ошибке, очистите обязательное поле и нажимайте Tab, пока фокус не выйдет за
          пределы редактора.
        </StoryDemoDescription>
        <InlineEdit
          label="Название"
          defaultValue="Editable text"
          required
          blurBehavior={blurBehavior}
          invalidBlurBehavior={invalidBlurBehavior}
        />
        <label>
          Действие при уходе фокуса{' '}
          <select value={blurBehavior} onChange={(event) => setBlurBehavior(event.target.value as BlurBehavior)}>
            <option value="cancel">Отменить</option>
            <option value="save">Сохранить</option>
            <option value="keepOpen">Оставить открытым</option>
          </select>
        </label>
        <label>
          Действие при невалидном значении{' '}
          <select
            disabled={blurBehavior !== 'save'}
            value={invalidBlurBehavior}
            onChange={(event) => setInvalidBlurBehavior(event.target.value as InvalidBlurBehavior)}
          >
            <option value="keepOpen">Оставить открытым</option>
            <option value="cancel">Отменить</option>
          </select>
        </label>
      </StoryDemoItem>
    </StoryDemoContainer>
  );
};
