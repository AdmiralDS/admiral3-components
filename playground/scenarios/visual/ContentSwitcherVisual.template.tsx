import { CategoryGridOutline, CategoryShowTableOutline, RedactListBulletedOutline } from '@admiral-ds/admiral3-icons';
import styled from 'styled-components';

import { ContentSwitcher } from '@admiral-ds/admiral3-components';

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
import {
  CONTENT_SWITCHER_APPEARANCES,
  CONTENT_SWITCHER_DIMENSIONS,
} from '../../../src/components/ContentSwitcher/constants';

const AdaptiveSample = styled(VisualSample)`
  inline-size: 320px;
`;

const items = [
  { value: 'list', label: 'Список', Icon: RedactListBulletedOutline, badge: 12 },
  { value: 'grid', label: 'Сетка', Icon: CategoryGridOutline, badge: 3 },
  { value: 'table', label: 'Таблица', Icon: CategoryShowTableOutline, badge: 0 },
] as const;

const renderItems = (disabled?: string) =>
  items.map(({ value, label }) => (
    <ContentSwitcher.Item key={value} value={value} disabled={value === disabled}>
      {label}
    </ContentSwitcher.Item>
  ));

const renderAppearances = () => (
  <VisualGroups>
    {CONTENT_SWITCHER_APPEARANCES.map((appearance) => (
      <VisualGroup key={appearance}>
        <VisualGroupTitle>{appearance}</VisualGroupTitle>
        <VisualSamples>
          {CONTENT_SWITCHER_DIMENSIONS.map((dimension) => (
            <VisualSample key={dimension}>
              <VisualLabel>{dimension}</VisualLabel>
              <ContentSwitcher
                appearance={appearance}
                dimension={dimension}
                value="grid"
                aria-label={`${appearance}, ${dimension}`}
              >
                {renderItems()}
              </ContentSwitcher>
            </VisualSample>
          ))}
        </VisualSamples>
      </VisualGroup>
    ))}
  </VisualGroups>
);

export const ContentSwitcherVisualTemplate = () => (
  <VisualLayout>
    <VisualSection>
      <VisualTitle>Sizes and appearances</VisualTitle>
      {renderAppearances()}
    </VisualSection>
    <VisualSection>
      <VisualTitle>States</VisualTitle>
      <VisualGroups>
        <VisualGroup>
          <VisualGroupTitle>Disabled item</VisualGroupTitle>
          <VisualSamples>
            {CONTENT_SWITCHER_APPEARANCES.map((appearance) => (
              <VisualSample key={appearance}>
                <VisualLabel>{appearance}</VisualLabel>
                <ContentSwitcher appearance={appearance} value="grid" aria-label={appearance}>
                  {renderItems('table')}
                </ContentSwitcher>
              </VisualSample>
            ))}
          </VisualSamples>
        </VisualGroup>
        <VisualGroup>
          <VisualGroupTitle>Outlined</VisualGroupTitle>
          <VisualSamples>
            {(['ghost', 'ghostContrast'] as const).map((appearance) => (
              <VisualSample key={appearance}>
                <VisualLabel>{appearance}</VisualLabel>
                <ContentSwitcher appearance={appearance} outlined value="grid" aria-label={`${appearance} outlined`}>
                  {renderItems()}
                </ContentSwitcher>
              </VisualSample>
            ))}
          </VisualSamples>
        </VisualGroup>
        <VisualGroup>
          <VisualGroupTitle>Content and adaptive width</VisualGroupTitle>
          <VisualSamples>
            <VisualSample>
              <VisualLabel>Icon and badge</VisualLabel>
              <ContentSwitcher value="grid" aria-label="Иконки и счётчики">
                {items.map(({ value, label, Icon, badge }) => (
                  <ContentSwitcher.Item key={value} value={value} icon={<Icon />} badge={badge}>
                    {label}
                  </ContentSwitcher.Item>
                ))}
              </ContentSwitcher>
            </VisualSample>
            <VisualSample>
              <VisualLabel>Icon only</VisualLabel>
              <ContentSwitcher value="grid" aria-label="Иконки">
                {items.map(({ value, label, Icon }) => (
                  <ContentSwitcher.Item key={value} value={value} icon={<Icon />} aria-label={label} />
                ))}
              </ContentSwitcher>
            </VisualSample>
            <AdaptiveSample>
              <VisualLabel>Adaptive</VisualLabel>
              <ContentSwitcher adaptive value="review" aria-label="Заявки">
                <ContentSwitcher.Item value="all">Все</ContentSwitcher.Item>
                <ContentSwitcher.Item value="review">На согласовании</ContentSwitcher.Item>
                <ContentSwitcher.Item value="archive">Архив</ContentSwitcher.Item>
              </ContentSwitcher>
            </AdaptiveSample>
          </VisualSamples>
        </VisualGroup>
      </VisualGroups>
    </VisualSection>
  </VisualLayout>
);
