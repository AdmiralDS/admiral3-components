import type { PlaygroundScenario } from './index';
import { InlineEditBlurTemplate } from './inline-edit-blur.template';
import { InlineEditAreaPlaygroundTemplate } from '../../src/components/InlineEditArea/stories/InlineEditAreaPlayground.template';

export const inlineEditAreaScenarios: PlaygroundScenario[] = [
  {
    id: 'inline-edit-area/default',
    title: 'InlineEditArea Default',
    render: () => (
      <InlineEditAreaPlaygroundTemplate
        defaultValue="Editable text"
        label="Название"
        description="Пояснение"
        editWidth={240}
        data-testid="inline-edit-area"
      />
    ),
  },
  {
    id: 'inline-edit-area/blur',
    title: 'InlineEditArea Blur',
    render: () => <InlineEditBlurTemplate multiline />,
  },
];
