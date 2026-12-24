import type { PlaygroundScenario } from './index';
import { StaticNotificationDismissibleTemplate } from '../../src/components/StaticNotification/stories/StaticNotificationDismissible.template';
import { StaticNotificationPlaygroundTemplate } from '../../src/components/StaticNotification/stories/StaticNotificationPlayground.template';
import { StaticNotificationStatusesTemplate } from '../../src/components/StaticNotification/stories/StaticNotificationStatuses.template';

export const staticNotificationScenarios: PlaygroundScenario[] = [
  {
    id: 'static-notification/default',
    title: 'StaticNotification Default',
    render: () => <StaticNotificationPlaygroundTemplate data-testid="static-notification" />,
  },
  {
    id: 'static-notification/statuses',
    title: 'StaticNotification Statuses',
    render: () => <StaticNotificationStatusesTemplate data-testid="static-notification" />,
  },
  {
    id: 'static-notification/with-close-icon',
    title: 'StaticNotification With Close Icon',
    render: () => <StaticNotificationDismissibleTemplate />,
  },
];
