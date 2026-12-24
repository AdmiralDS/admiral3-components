import { useId, useState, type ReactNode } from 'react';

import styled from 'styled-components';

import { FileUploader, type FileItemDimension, type FileUploaderItem } from '@admiral-ds/admiral3-components';

import { StoryDemoDescription } from '../../stories/StoryContainers';

const Example = styled.div`
  display: grid;
  gap: 24px;
  width: 100%;
  max-width: 1000px;
`;

const Pair = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 480px), 1fr));
  gap: 24px 40px;
`;

const Column = styled.div`
  display: grid;
  align-content: start;
  gap: 16px;
  max-width: 480px;
  min-width: 0;
`;

const Mobile = styled(Column)`
  max-width: 288px;
`;

const files: FileUploaderItem[] = [
  { id: 'report', name: 'Загружен.zip', size: 2_500_000, status: 'uploaded' },
  { id: 'archive', name: 'Грузится.zip', size: 9_000_000, status: 'loading', progress: 50 },
  { id: 'notes', name: 'В очереди.zip', size: 920_000, status: 'queue' },
];

interface ListExampleProps {
  dimension: FileItemDimension;
  twoColumns?: boolean;
  label: string;
  children?: ReactNode;
}

function ListExample({ dimension, twoColumns = false, label, children }: ListExampleProps) {
  const id = useId();
  const [items, setItems] = useState(
    twoColumns
      ? [
          { id: 'first', name: 'Отчёт.zip', size: 250_000 },
          { id: 'second', name: 'Смета.zip', size: 320_000 },
          ...files,
        ]
      : files,
  );
  return (
    <>
      <StoryDemoDescription as="label" htmlFor={id}>
        <strong>{label}</strong>
      </StoryDemoDescription>
      {children}
      <FileUploader
        id={id}
        files={items}
        onFilesChange={setItems}
        dropAreaText="Перетащите документы сюда или выберите их на устройстве. Можно выбрать несколько файлов."
        twoColumns={twoColumns}
        slotProps={{ list: { 'aria-label': label }, item: { dimension } }}
      />
    </>
  );
}

export const FileUploaderLayoutsTemplate = () => (
  <Example>
    <StoryDemoDescription>
      По умолчанию файлы идут друг под другом. Включите <code>twoColumns</code> для двух колонок. При нечётном
      количестве файлов последняя строка занимает ширину одной колонки. Отступы зависят от{' '}
      <code>slotProps.item.dimension</code> и составляют 12 px для M и 16 px для L. Статусы в этом примере заданы для
      сравнения.
    </StoryDemoDescription>
    <StoryDemoDescription>
      При включённом <code>twoColumns</code> список сохраняет две колонки даже в узком контейнере. Если места мало,
      имена и размеры файлов могут обрезаться. На узких экранах рекомендуем отключать <code>twoColumns</code> в
      приложении, как в примере «Мобильный экран» ниже.
    </StoryDemoDescription>
    {[false, true].map((twoColumns) => (
      <Pair key={String(twoColumns)}>
        {(['l', 'm'] as const).map((dimension) => (
          <Column key={dimension}>
            <ListExample
              dimension={dimension}
              twoColumns={twoColumns}
              label={`${twoColumns ? 'Две колонки' : 'Одна колонка'} · ${dimension.toUpperCase()}`}
            />
          </Column>
        ))}
      </Pair>
    ))}
    <Mobile>
      <ListExample dimension="l" label="Мобильный экран">
        <StoryDemoDescription>
          При ширине экрана 320 px и отступах по 16 px для поля остаётся 288 px. Здесь используется одна колонка и
          размер L.
        </StoryDemoDescription>
      </ListExample>
    </Mobile>
  </Example>
);
