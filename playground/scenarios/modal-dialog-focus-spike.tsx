import type { PlaygroundScenario } from './index';
import { ModalDialogFocusSpike } from './ModalDialogFocusSpike';

export const modalDialogFocusSpikeScenarios: PlaygroundScenario[] = [
  {
    id: 'modal/dialog-focus-spike',
    title: 'Modal Native Focus Spike',
    render: () => <ModalDialogFocusSpike />,
  },
];
