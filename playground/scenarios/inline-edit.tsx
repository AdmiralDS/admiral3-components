import type { PlaygroundScenario } from './index';
import { InlineEditDirtyTemplate } from '../../src/components/InlineEdit/stories/InlineEditDirty.template';
import { InlineEditPlaygroundTemplate } from '../../src/components/InlineEdit/stories/InlineEditPlayground.template';

export const inlineEditScenarios: PlaygroundScenario[] = [
  {
    id: 'inline-edit/default',
    title: 'InlineEdit Default',
    render: () => (
      <InlineEditPlaygroundTemplate
        defaultValue="Editable text"
        label="Название"
        description="Пояснение"
        editWidth={240}
        data-testid="inline-edit"
      />
    ),
  },
  {
    id: 'inline-edit/blur',
    title: 'InlineEdit Blur',
    render: () => <InlineEditDirtyTemplate />,
  },
];
