import { useState } from 'react';

import styled from 'styled-components';

import { cssToken } from '#src/theme/cssToken';

import { Accordion, type AccordionProps } from '@admiral-ds/admiral3-components';

import { StoryDemoContainer, StoryDemoDescription } from '../../stories/StoryContainers';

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

const StoryDemoContainerStyled = styled(StoryDemoContainer)`
  height: 500px;
  justify-content: flex-start;
`;

export const AccordionExample = (args: AccordionProps) => (
  <Surface $contrast={args.appearance === 'ghost'}>
    <Accordion {...args} />
  </Surface>
);

export const AccordionControlledUncontrolledTemplate = (args: AccordionProps) => {
  const [expanded, setExpanded] = useState(false);

  return (
    <StoryDemoContainerStyled $direction="column" $gap="16px" $withBackground={false}>
      <StoryDemoDescription>
        В controlled-режиме родитель задаёт <code>expanded</code> и обновляет его через <code>onExpandedChange</code>. В
        uncontrolled-режиме секция хранит состояние сама, а <code>defaultExpanded</code> задаёт начальное раскрытие.
      </StoryDemoDescription>

      <StoryDemoDescription $textAlign="start" style={{ width: '100%' }}>
        Controlled
      </StoryDemoDescription>
      <AccordionExample {...args}>
        <Accordion.Item title="Доставка" expanded={expanded} onExpandedChange={setExpanded}>
          Выберите удобный способ доставки при оформлении заказа.
        </Accordion.Item>
      </AccordionExample>

      <StoryDemoDescription $textAlign="start" style={{ width: '100%' }}>
        Uncontrolled
      </StoryDemoDescription>
      <AccordionExample {...args}>
        <Accordion.Item title="Оплата" defaultExpanded>
          Оплатить заказ можно банковской картой при оформлении.
        </Accordion.Item>
        <Accordion.Item title="Доставка">Выберите удобный способ доставки при оформлении заказа.</Accordion.Item>
      </AccordionExample>
    </StoryDemoContainerStyled>
  );
};
