import styled from 'styled-components';

import {
  FileUploader,
  FormItem,
  type FileUploaderItem,
  type FileUploaderProps,
  type FormItemProps,
} from '@admiral-ds/admiral3-components';

import {
  VisualGroup,
  VisualGroups,
  VisualGroupTitle,
  VisualLayout,
  VisualSample,
  VisualSamples,
  VisualSection,
  VisualTitle,
} from './VisualLayout';
import { FILE_ITEM_DIMENSIONS } from '../../../src/components/FileUploader/FileItem/constants';

const Sample = styled(VisualSample)`
  width: 480px;
  align-items: stretch;
`;

type VisualVariant = {
  label: string;
  props: FileUploaderProps;
  formItem?: Omit<FormItemProps, 'children'>;
};

const files: FileUploaderItem[] = [
  { id: 'zip', name: 'Материалы.zip', size: 5_000_000, status: 'uploaded' },
  { id: 'pdf', name: 'Документ.pdf', size: 1_450_000, status: 'loading', progress: 50 },
  { id: 'docx', name: 'Пояснительная записка.docx', size: 400_000, status: 'queue' },
  { id: 'txt', name: 'Комментарии.txt', size: 18_000, status: 'error', progress: 50, errorMessage: 'Ошибка загрузки' },
];

const variants: VisualVariant[] = FILE_ITEM_DIMENSIONS.map((dimension) => ({
  label: `size ${dimension}`,
  props: { slotProps: { item: { dimension } }, files, twoColumns: true },
}));

const states: VisualVariant[] = [
  { label: 'default', props: {} },
  { label: 'disabled', props: { disabled: true } },
  { label: 'required', props: { id: 'required-files' }, formItem: { label: 'Документы', required: true } },
  {
    label: 'error',
    props: { 'aria-describedby': 'files-error' },
    formItem: { status: 'error', description: <span id="files-error">Необходимо добавить файлы</span> },
  },
  {
    label: 'limit reached',
    props: { files: files.slice(0, 3), 'aria-describedby': 'files-limit', twoColumns: true },
    formItem: { status: 'error', description: <span id="files-limit">Часть файлов не добавлена</span> },
  },
];

const renderMatrix = (items: VisualVariant[]) => (
  <VisualGroups>
    {items.map(({ label, props, formItem }) => {
      const uploader = (
        <FileUploader {...props} dropAreaText="Перетащите или выберите не более 5 документов до 250 MB каждый" />
      );
      return (
        <VisualGroup key={label}>
          <VisualGroupTitle>{label}</VisualGroupTitle>
          <VisualSamples>
            <Sample>
              {formItem ? (
                <FormItem htmlFor={props.id} {...formItem}>
                  {uploader}
                </FormItem>
              ) : (
                uploader
              )}
            </Sample>
          </VisualSamples>
        </VisualGroup>
      );
    })}
  </VisualGroups>
);

export const FileUploaderVisualTemplate = () => (
  <VisualLayout>
    <VisualSection>
      <VisualTitle>Sizes and appearances</VisualTitle>
      {renderMatrix(variants)}
    </VisualSection>
    <VisualSection>
      <VisualTitle>States</VisualTitle>
      {renderMatrix(states)}
    </VisualSection>
  </VisualLayout>
);
