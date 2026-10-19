import type { PlaygroundScenario } from './index';
import { ModalDialogSpike } from './ModalDialogSpike';

export const modalDialogSpikeScenarios: PlaygroundScenario[] = [
  {
    id: 'modal/dialog-spike',
    title: 'Modal Native Dialog Spike',
    render: () => <ModalDialogSpike />,
  },
];
