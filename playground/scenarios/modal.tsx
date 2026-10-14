import type { PlaygroundScenario } from './index';
import type { ModalProps } from '../../src/components/Modal';
import { ModalPlaygroundTemplate } from '../../src/components/Modal/stories/ModalPlayground.template';

const defaultArgs: ModalProps = {
  children: 'Modal',
};

export const modalScenarios: PlaygroundScenario[] = [
  {
    id: 'modal/default',
    title: 'Modal Default',
    render: () => <ModalPlaygroundTemplate {...defaultArgs} data-testid="modal" />,
  },
];
