import type { PlaygroundScenario } from './index';
import { FileItemDirtyTemplate } from '../../src/components/FileUploader/stories/FileItemDirty.template';

export const fileItemScenarios: PlaygroundScenario[] = [
  {
    id: 'file-item/default',
    title: 'FileItem',
    render: () => <FileItemDirtyTemplate />,
  },
];
