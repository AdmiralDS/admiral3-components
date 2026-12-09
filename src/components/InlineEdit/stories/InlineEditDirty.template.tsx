import { useState } from 'react';

import styled from 'styled-components';

import { InlineEdit, InlineEditArea, type InlineEditProps } from '@admiral-ds/admiral3-components';

const EditorRow = styled.div`
  display: flex;
  align-items: flex-start;
  gap: 8px;
`;

type BlurBehavior = NonNullable<InlineEditProps['blurBehavior']>;
type InvalidBlurBehavior = NonNullable<InlineEditProps['invalidBlurBehavior']>;

export function InlineEditDirtyTemplate({ multiline = false }: { multiline?: boolean }) {
  const [blurBehavior, setBlurBehavior] = useState<BlurBehavior>('cancel');
  const [invalidBlurBehavior, setInvalidBlurBehavior] = useState<InvalidBlurBehavior>('keepOpen');
  const [clicks, setClicks] = useState(0);
  const [showEditor, setShowEditor] = useState(true);
  const [hideOnFocus, setHideOnFocus] = useState(false);
  const [hasError, setHasError] = useState(false);
  const [savedValues, setSavedValues] = useState<string[]>([]);
  const Editor = multiline ? InlineEditArea : InlineEdit;

  return (
    <>
      <label>
        Действие при уходе фокуса
        <select value={blurBehavior} onChange={(event) => setBlurBehavior(event.target.value as BlurBehavior)}>
          <option value="cancel">Отменить</option>
          <option value="save">Сохранить</option>
          <option value="keepOpen">Оставить открытым</option>
        </select>
      </label>
      <label>
        Действие при ошибке
        <select
          value={invalidBlurBehavior}
          onChange={(event) => setInvalidBlurBehavior(event.target.value as InvalidBlurBehavior)}
        >
          <option value="keepOpen">Оставить открытым</option>
          <option value="cancel">Отменить</option>
        </select>
      </label>
      <label>
        <input type="checkbox" checked={hideOnFocus} onChange={(event) => setHideOnFocus(event.target.checked)} />
        Скрывать редактор при фокусе на внешнем элементе
      </label>
      <label>
        <input type="checkbox" checked={hasError} onChange={(event) => setHasError(event.target.checked)} />
        Показывать ошибку
      </label>
      <EditorRow>
        {showEditor && (
          <Editor
            data-testid="blur-editor"
            defaultValue="Initial"
            description="Пояснение к полю"
            editWidth={280}
            required
            status={hasError ? 'error' : undefined}
            blurBehavior={blurBehavior}
            invalidBlurBehavior={invalidBlurBehavior}
            onSave={(value) => setSavedValues((values) => [...values, value])}
          />
        )}
        <button
          type="button"
          tabIndex={0}
          onFocus={() => {
            if (hideOnFocus) setShowEditor(false);
          }}
          onClick={(event) => {
            event.stopPropagation();
            event.currentTarget.focus();
            setClicks((count) => count + 1);
          }}
        >
          Соседнее действие
        </button>
        <output aria-label="Количество кликов">{clicks}</output>
        <button type="button" onClick={() => setShowEditor(false)}>
          Скрыть редактор
        </button>
        {hideOnFocus && <input aria-label="Поле вне редактора" onFocus={() => setShowEditor(false)} />}
        <output aria-label="Сохранённые значения">{savedValues.join(', ')}</output>
      </EditorRow>
    </>
  );
}
