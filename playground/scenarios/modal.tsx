import type { PlaygroundScenario } from './index';
import { ModalFocusTemplate } from '../../src/components/Modal/stories/ModalFocus.template';
import { ModalNestedTemplate } from '../../src/components/Modal/stories/ModalNested.template';
import { ModalPlaygroundTemplate } from '../../src/components/Modal/stories/ModalPlayground.template';
import { ModalPortalledContentTemplate } from '../../src/components/Modal/stories/ModalPortalledContent.template';
import { ModalScrollTemplate } from '../../src/components/Modal/stories/ModalScroll.template';
import { ModalScrollLockTemplate } from '../../src/components/Modal/stories/ModalScrollLock.template';

export const modalScenarios: PlaygroundScenario[] = [
  {
    id: 'modal/default',
    title: 'Modal Default',
    render: () => <ModalPlaygroundTemplate data-testid="modal" closeOnEscapeKeyDown closeOnOutsideClick />,
  },
  {
    id: 'modal/focus',
    title: 'Modal / Focus management',
    render: () => <ModalFocusTemplate width={480} />,
  },
  {
    id: 'modal/nested',
    title: 'Modal / Nested',
    render: () => <ModalNestedTemplate width={480} />,
  },
  {
    id: 'modal/scrollable-content',
    title: 'Modal / Scrollable content',
    render: () => <ModalScrollTemplate width={560} />,
  },
  {
    id: 'modal/scroll-lock',
    title: 'Modal / Scroll lock',
    render: () => <ModalScrollLockTemplate />,
  },
  {
    id: 'modal/portalled-content',
    title: 'Modal / Portalled content',
    render: () => <ModalPortalledContentTemplate width={520} />,
  },
];
