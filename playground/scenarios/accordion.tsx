import { Accordion } from '@admiral-ds/admiral3-components';

import type { PlaygroundScenario } from './index';
import {
  AccordionExample,
  AccordionPlaygroundTemplate,
} from '../../src/components/Accordion/stories/AccordionPlayground.template';

export const accordionScenarios: PlaygroundScenario[] = [
  {
    id: 'accordion/default',
    title: 'Accordion Default',
    render: () => <AccordionPlaygroundTemplate data-testid="accordion" />,
  },
  {
    id: 'accordion/states',
    title: 'Accordion States',
    render: () => (
      <AccordionExample data-testid="accordion">
        <Accordion.Item title="Оплата">Оплатить заказ можно банковской картой при оформлении.</Accordion.Item>
        <Accordion.Item title="Доставка" defaultExpanded>
          <label>
            Почтовый индекс <input inputMode="numeric" name="postal-code" autoComplete="postal-code" />
          </label>
        </Accordion.Item>
        <Accordion.Item title="Возврат" chevronPosition="left" contentMaxHeight={180}>
          {'Оформите возврат в личном кабинете. '.repeat(22).trim()}
        </Accordion.Item>
        <Accordion.Item title="Архив заказов" disabled>
          Содержимое недоступной секции.
        </Accordion.Item>
      </AccordionExample>
    ),
  },
];
