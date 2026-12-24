import { useState } from 'react';

import { StaticNotificationCustomTemplate } from './StaticNotificationCustom.template';

export const StaticNotificationDismissibleTemplate = () => {
  const [visible, setVisible] = useState(true);

  return visible ? (
    <StaticNotificationCustomTemplate
      data-testid="static-notification"
      closeButtonProps={{ 'aria-label': 'Закрыть уведомление' }}
      onClose={() => setVisible(false)}
    />
  ) : (
    <p role="status">Уведомление закрыто</p>
  );
};
