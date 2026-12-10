import { useId, useState } from 'react';

import { Button, FileUploader, FormItem, type FileUploaderItem } from '@admiral-ds/admiral3-components';

const maxFiles = 2;

export function FileUploaderFormDirtyTemplate() {
  const id = useId();
  const errorId = `${id}-error`;
  const [listError, setListError] = useState('');
  const [files, setFiles] = useState<FileUploaderItem[]>([]);

  const handleFilesChange = (nextFiles: FileUploaderItem[]) => {
    setListError(nextFiles.length > maxFiles ? 'Не удалось добавить один или несколько файлов' : '');
    if (files.length === maxFiles && nextFiles.length > maxFiles) return;
    setFiles(nextFiles.slice(0, maxFiles));
  };

  return (
    <form
      onSubmit={(event) => event.preventDefault()}
      onReset={(event) => {
        if (event.defaultPrevented) return;
        setListError('');
        setFiles([]);
      }}
    >
      <FormItem
        label="Документы"
        htmlFor={id}
        required
        status={listError ? 'error' : undefined}
        description={
          listError && (
            <span id={errorId} role="status">
              {listError}
            </span>
          )
        }
      >
        <FileUploader
          id={id}
          aria-describedby={listError ? errorId : undefined}
          name="documents"
          accept=".txt,text/plain"
          files={files}
          onFilesChange={handleFilesChange}
        />
      </FormItem>
      <Button type="submit">Отправить</Button>
      <Button type="reset">Сбросить</Button>
    </form>
  );
}
