import type { PlaygroundScenario } from './index';
import { FileUploaderActionsTemplate } from '../../src/components/FileUploader/stories/FileUploaderActions.template';
import { FileUploaderFormDirtyTemplate } from '../../src/components/FileUploader/stories/FileUploaderFormDirty.template';
import { FileUploaderValidationTemplate } from '../../src/components/FileUploader/stories/FileUploaderValidation.template';

export const fileUploaderScenarios: PlaygroundScenario[] = [
  {
    id: 'file-uploader/default',
    title: 'FileUploader в нативной форме',
    render: () => <FileUploaderFormDirtyTemplate />,
  },
  {
    id: 'file-uploader/validation',
    title: 'Проверка списка файлов',
    render: () => <FileUploaderValidationTemplate />,
  },
  {
    id: 'file-uploader/actions',
    title: 'Доступность действий с файлами',
    render: () => <FileUploaderActionsTemplate />,
  },
];
