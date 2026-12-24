import styled from 'styled-components';

import { Accordion } from '@admiral-ds/admiral3-components';

import {
  VisualContrastSurface,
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
import { ACCORDION_APPEARANCES, ACCORDION_DIMENSIONS } from '../../../src/components/Accordion/constants';

const SampleAccordion = styled(Accordion)`
  width: 360px;
  max-width: 100%;
`;

export const AccordionVisualTemplate = () => (
  <VisualLayout>
    <VisualSection>
      <VisualTitle>Sizes and appearances</VisualTitle>
      <VisualGroups>
        {ACCORDION_APPEARANCES.map((appearance) => (
          <VisualGroup key={appearance}>
            <VisualGroupTitle>{appearance}</VisualGroupTitle>
            <VisualSamples>
              {ACCORDION_DIMENSIONS.map((dimension) => {
                const accordion = (
                  <SampleAccordion
                    appearance={appearance}
                    dimension={dimension}
                    data-accordion-visual={`${appearance}-${dimension}`}
                  >
                    <Accordion.Item title="Закрытая секция">Содержимое закрытой секции</Accordion.Item>
                    <Accordion.Item title="Открытая секция" chevronPosition="left" defaultExpanded>
                      Панель раскрывается под заголовком и занимает высоту своего содержимого.
                    </Accordion.Item>
                    <Accordion.Item title="Недоступная секция" disabled>
                      Содержимое недоступной секции
                    </Accordion.Item>
                  </SampleAccordion>
                );

                return (
                  <VisualSample key={dimension}>
                    <VisualLabel>{dimension.toUpperCase()}</VisualLabel>
                    {appearance === 'ghost' ? <VisualContrastSurface>{accordion}</VisualContrastSurface> : accordion}
                  </VisualSample>
                );
              })}
            </VisualSamples>
          </VisualGroup>
        ))}
      </VisualGroups>
    </VisualSection>
    <VisualSection>
      <VisualTitle>States</VisualTitle>
      <VisualGroup>
        <VisualGroupTitle>Custom content and gap</VisualGroupTitle>
        <VisualSamples>
          <VisualSample>
            <SampleAccordion appearance="flat" gap={12}>
              <Accordion.Item title="Доставка" defaultExpanded>
                <label>
                  Почтовый индекс <input defaultValue="101000" name="postal-code" autoComplete="postal-code" />
                </label>
              </Accordion.Item>
              <Accordion.Item title="Самовывоз">Адрес пункта самовывоза</Accordion.Item>
            </SampleAccordion>
          </VisualSample>
        </VisualSamples>
      </VisualGroup>
    </VisualSection>
  </VisualLayout>
);
