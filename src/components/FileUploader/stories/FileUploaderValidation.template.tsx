import { useId, useState } from 'react';

import styled from 'styled-components';

import {
  Button,
  CheckBox,
  defaultValidateFiles,
  FileUploader,
  FormItem,
  type FileUploaderItem,
} from '@admiral-ds/admiral3-components';

import { StoryDemoDescription } from '../../stories/StoryContainers';

const Example = styled.form`
  display: grid;
  gap: 16px;
  max-width: 480px;

  > button {
    justify-self: start;
  }
`;

function validatePair(files: readonly FileUploaderItem[], required: boolean) {
  return defaultValidateFiles(files, required) || (files.length < 2 ? 'Добавьте второй документ' : '');
}

export const FileUploaderValidationTemplate = () => {
  const id = useId();
  const errorId = `${id}-error`;
  const [files, setFiles] = useState<FileUploaderItem[]>([{ id: 'existing', name: 'Заявление.pdf' }]);
  const [requirePair, setRequirePair] = useState(false);
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  function clearFeedback() {
    setError('');
    setSubmitted(false);
  }

  return (
    <Example
      onSubmit={(event) => {
        event.preventDefault();
        setSubmitted(true);
      }}
    >
      <StoryDemoDescription>
        При проверке обязательного поля учитывается весь список, включая «Заявление.pdf». По умолчанию пустой
        обязательный список и ошибка загрузки блокируют отправку. Файлы в очереди и в процессе загрузки её не блокируют.
        Включите дополнительное правило и попробуйте отправить форму с одним документом.
      </StoryDemoDescription>
      <StoryDemoDescription>
        Из списка в <code>FormData</code> попадают только файлы с <code>item.file</code>. У «Заявление.pdf» есть только
        имя и идентификатор. Идентификаторы ранее загруженных документов приложение передаёт на сервер отдельно.
      </StoryDemoDescription>
      <CheckBox
        checked={requirePair}
        onChange={(event) => {
          setRequirePair(event.currentTarget.checked);
          clearFeedback();
        }}
      >
        Требовать не менее двух документов
      </CheckBox>
      <FormItem
        label="Документы"
        htmlFor={id}
        required
        status={error ? 'error' : undefined}
        description={error && <span id={errorId}>{error}</span>}
      >
        <FileUploader
          id={id}
          name="documents"
          files={files}
          onFilesChange={(nextFiles) => {
            setFiles(nextFiles);
            clearFeedback();
          }}
          validateFiles={requirePair ? validatePair : defaultValidateFiles}
          aria-describedby={error ? errorId : undefined}
          onInvalid={(event) => {
            event.preventDefault();
            setError(event.currentTarget.validationMessage);
            event.currentTarget.focus();
          }}
        />
      </FormItem>
      <Button type="submit">Отправить</Button>
      {submitted && <span role="status">Форма прошла проверку</span>}
    </Example>
  );
};
