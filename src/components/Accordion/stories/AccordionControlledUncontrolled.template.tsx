import { useState } from 'react';

import { textStyles } from '@admiral-ds/admiral3-tokens';
import styled from 'styled-components';

import { cssToken } from '#src/theme/cssToken';

import { Accordion, type AccordionProps } from '@admiral-ds/admiral3-components';

import { StoryDemoDescription } from '../../stories/StoryContainers';

const Examples = styled.div`
  display: grid;
  align-self: flex-start;
  gap: 24px;
  max-width: 800px;
  width: 100%;
`;

const Example = styled.div`
  display: grid;
  justify-items: start;
  gap: 12px;
`;

const ExampleHeading = styled.h2`
  ${textStyles.header.h6}
  margin: 0;
`;

const Surface = styled.div<{ $contrast: boolean }>`
  box-sizing: border-box;
  width: 100%;
  max-width: 800px;
  padding: ${({ $contrast }) => ($contrast ? '16px' : '0')};
  background-color: ${({ $contrast }) =>
    $contrast
      ? cssToken('--admiral-color-neutral-base-2-rest', (theme) => theme.color.neutral.base._2.rest)
      : 'transparent'};
`;

export const AccordionExample = (args: AccordionProps) => (
  <Surface $contrast={args.appearance === 'ghost'}>
    <Accordion {...args} />
  </Surface>
);

export const AccordionControlledUncontrolledTemplate = (args: AccordionProps) => {
  const [expanded, setExpanded] = useState(false);

  return (
    <Examples>
      <StoryDemoDescription>
        В controlled-режиме родитель задаёт <code>expanded</code> и обновляет его через <code>onExpandedChange</code>. В
        uncontrolled-режиме секция хранит состояние сама, а <code>defaultExpanded</code> задаёт начальное раскрытие.
      </StoryDemoDescription>
      <Example>
        <ExampleHeading>Controlled</ExampleHeading>
        <AccordionExample {...args}>
          <Accordion.Item title="Доставка" expanded={expanded} onExpandedChange={setExpanded}>
            Выберите удобный способ доставки при оформлении заказа.
          </Accordion.Item>
        </AccordionExample>
      </Example>
      <Example>
        <ExampleHeading>Uncontrolled</ExampleHeading>
        <AccordionExample {...args}>
          <Accordion.Item title="Оплата" defaultExpanded>
            Оплатить заказ можно банковской картой при оформлении.
          </Accordion.Item>
          <Accordion.Item title="Доставка">Выберите удобный способ доставки при оформлении заказа.</Accordion.Item>
        </AccordionExample>
      </Example>
    </Examples>
  );
};
