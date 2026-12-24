import { Button, StaticNotification } from '@admiral-ds/admiral3-components';

import {
  VisualGroup,
  VisualGroups,
  VisualGroupTitle,
  VisualLabel,
  VisualLayout,
  VisualSample,
  VisualSamples,
  VisualSection,
  VisualTitle,
} from './VisualLayout';
import { STATIC_NOTIFICATION_STATUSES } from '../../../src/components/StaticNotification/constants';

const appearances = [
  { label: 'Outlined', outlined: true, filled: false },
  { label: 'Filled', outlined: false, filled: true },
  { label: 'Outlined and filled', outlined: true, filled: true },
  { label: 'Icon only', outlined: false, filled: false },
];

export const StaticNotificationVisualTemplate = () => (
  <VisualLayout>
    <VisualSection>
      <VisualTitle>Statuses and appearances</VisualTitle>
      <VisualGroups>
        {STATIC_NOTIFICATION_STATUSES.map((status) => (
          <VisualGroup key={status}>
            <VisualGroupTitle>{status}</VisualGroupTitle>
            <VisualSamples>
              {appearances.map(({ label, ...props }) => (
                <VisualSample key={label}>
                  <VisualLabel>{label}</VisualLabel>
                  <StaticNotification
                    {...props}
                    status={status}
                    showStatusIcon
                    title="Заголовок"
                    content="Текст уведомления"
                  />
                </VisualSample>
              ))}
            </VisualSamples>
          </VisualGroup>
        ))}
      </VisualGroups>
    </VisualSection>
    <VisualSection>
      <VisualTitle>Content and actions</VisualTitle>
      <VisualGroups>
        <VisualGroup>
          <VisualGroupTitle>Content</VisualGroupTitle>
          <VisualSamples>
            <VisualSample>
              <VisualLabel>Default</VisualLabel>
              <StaticNotification title="Документ отправлен" content="Ожидайте ответа." />
            </VisualSample>
            <VisualSample>
              <VisualLabel>Title only</VisualLabel>
              <StaticNotification title="Документ отправлен" />
            </VisualSample>
            <VisualSample>
              <VisualLabel>Content only</VisualLabel>
              <StaticNotification content="Ожидайте ответа." />
            </VisualSample>
            <VisualSample>
              <VisualLabel>Children</VisualLabel>
              <StaticNotification>Текст уведомления</StaticNotification>
            </VisualSample>
          </VisualSamples>
        </VisualGroup>
        <VisualGroup>
          <VisualGroupTitle>Actions</VisualGroupTitle>
          <VisualSamples>
            <VisualSample>
              <VisualLabel>Close</VisualLabel>
              <StaticNotification title="Готово" showCloseIcon closeButtonProps={{ 'aria-label': 'Закрыть' }} />
            </VisualSample>
            <VisualSample>
              <VisualLabel>Disabled close</VisualLabel>
              <StaticNotification
                title="Идёт проверка"
                showCloseIcon
                closeButtonProps={{ 'aria-label': 'Закрыть', disabled: true }}
              />
            </VisualSample>
            <VisualSample>
              <VisualLabel>Custom content</VisualLabel>
              <StaticNotification
                status="success"
                filled
                showStatusIcon
                showCloseIcon
                closeButtonProps={{ 'aria-label': 'Закрыть' }}
              >
                <StaticNotification.Title>Изменения сохранены</StaticNotification.Title>
                <StaticNotification.Content>Новая версия доступна в истории.</StaticNotification.Content>
                <StaticNotification.ButtonPanel>
                  <Button dimension="s">Открыть историю</Button>
                </StaticNotification.ButtonPanel>
              </StaticNotification>
            </VisualSample>
          </VisualSamples>
        </VisualGroup>
      </VisualGroups>
    </VisualSection>
  </VisualLayout>
);
