import { useId, useState } from 'react';

import { FileInput, FormItem } from '@admiral-ds/admiral3-components';

import { StoryDemoDescription, StoryDemoGrid } from '../../stories/StoryContainers';

const field = {
  accept: '.pdf,.jpg,.jpeg,.tif,.tiff,.png',
  dropAreaText: 'Перетащите или загрузите не более 5 документов до 100 MB каждый. В форматах PDF, JPEG, TIFF, PNG.',
};

export const FileInputStatesTemplate = () => {
  const id = useId();
  const [invalid, setInvalid] = useState(true);
  return (
    <StoryDemoGrid>
      <StoryDemoDescription>
        Обязательное поле отмечено звёздочкой. Выберите файл в поле с ошибкой, чтобы убрать сообщение. В последнем поле
        выбор отключён. Ограничения количества и размера проверяет приложение.
      </StoryDemoDescription>
      <FileInput {...field} />
      <FormItem label="Обязательно для заполнения" required htmlFor={id}>
        <FileInput {...field} id={id} />
      </FormItem>
      <FormItem
        label="Документы"
        status={invalid ? 'error' : undefined}
        htmlFor={id + '-invalid'}
        description={invalid && <span id={id + '-error'}>Не выбран ни один файл</span>}
      >
        <FileInput
          {...field}
          id={id + '-invalid'}
          aria-describedby={invalid ? id + '-error' : undefined}
          onChange={(event) => setInvalid(!event.currentTarget.files?.length)}
        />
      </FormItem>
      <FormItem label="Выбор файлов недоступен" disabled htmlFor={id + '-disabled'}>
        <FileInput {...field} id={id + '-disabled'} />
      </FormItem>
    </StoryDemoGrid>
  );
};
