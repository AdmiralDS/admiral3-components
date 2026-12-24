import { ContentSwitcher } from '@admiral-ds/admiral3-components';

import type { PlaygroundScenario } from './index';
import { ContentSwitcherAdaptiveTemplate } from '../../src/components/ContentSwitcher/stories/ContentSwitcherAdaptive.template';
import { ContentSwitcherIconOnlyTemplate } from '../../src/components/ContentSwitcher/stories/ContentSwitcherIconOnly.template';
import { ContentSwitcherPlaygroundTemplate } from '../../src/components/ContentSwitcher/stories/ContentSwitcherPlayground.template';

export const contentSwitcherScenarios: PlaygroundScenario[] = [
  {
    id: 'content-switcher/default',
    title: 'ContentSwitcher Default',
    render: () => <ContentSwitcherPlaygroundTemplate />,
  },
  {
    id: 'content-switcher/keyboard-navigation',
    title: 'ContentSwitcher Keyboard Navigation',
    render: () => (
      <>
        <input aria-label="До переключателя" />
        <ContentSwitcher aria-label="Вид данных" defaultValue="grid">
          <ContentSwitcher.Item value="list">Список</ContentSwitcher.Item>
          <ContentSwitcher.Item value="grid">Сетка</ContentSwitcher.Item>
          <ContentSwitcher.Item value="table" disabled>
            Таблица
          </ContentSwitcher.Item>
          <ContentSwitcher.Item value="cards">Карточки</ContentSwitcher.Item>
        </ContentSwitcher>
        <input aria-label="После переключателя" />
      </>
    ),
  },
  {
    id: 'content-switcher/adaptive',
    title: 'ContentSwitcher Adaptive',
    render: () => <ContentSwitcherAdaptiveTemplate />,
  },
  {
    id: 'content-switcher/tooltip',
    title: 'ContentSwitcher Tooltip',
    render: () => <ContentSwitcherIconOnlyTemplate />,
  },
];
