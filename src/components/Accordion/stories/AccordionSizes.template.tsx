import { Fragment } from 'react';

import styled from 'styled-components';

import { StoryDemoContainer, StoryDemoDescription } from '#src/components/stories/StoryContainers';
import { cssToken } from '#src/theme/cssToken';

import { Accordion, type AccordionProps } from '@admiral-ds/admiral3-components';

import { ACCORDION_DIMENSIONS } from '../constants';

const Surface = styled.div<{ $contrast: boolean }>`
  box-sizing: border-box;
  width: 100%;
  max-width: 640px;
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

export const AccordionSizesTemplate = (args: AccordionProps) => (
  <StoryDemoContainerStyled $direction="column" $gap="16px" $withBackground={false}>
    {ACCORDION_DIMENSIONS.map((dimension) => (
      <Fragment key={dimension}>
        <StoryDemoDescription $textAlign="start" style={{ width: '100%' }}>
          {dimension.toUpperCase()}
        </StoryDemoDescription>
        <AccordionExample {...args} dimension={dimension}>
          <Accordion.Item title="Оплата">Оплатить заказ можно банковской картой при оформлении.</Accordion.Item>
          <Accordion.Item title="Доставка" defaultExpanded>
            Выберите удобный способ доставки при оформлении заказа.
          </Accordion.Item>
        </AccordionExample>
      </Fragment>
    ))}
  </StoryDemoContainerStyled>
);
