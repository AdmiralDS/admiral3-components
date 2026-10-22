import type { PlaygroundScenario } from './index';
import { ModalDialogScrollSpike } from './ModalDialogScrollSpike';

export const modalDialogScrollSpikeScenarios: PlaygroundScenario[] = [
  {
    id: 'modal/dialog-scroll-spike',
    title: 'Modal Native Scroll Lock Spike',
    render: () => <ModalDialogScrollSpike />,
  },
];
