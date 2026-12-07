import { Fragment } from 'react';

import styled from 'styled-components';

import { StoryDemoContainer, StoryDemoDescription } from '#src/components/stories/StoryContainers';
import { cssToken } from '#src/theme/cssToken';

import { Accordion, type AccordionProps } from '@admiral-ds/admiral3-components';

import { ACCORDION_APPEARANCES } from '../constants';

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
  height: 1000px;
  justify-content: flex-start;
`;

export const AccordionExample = (args: AccordionProps) => (
  <Surface $contrast={args.appearance === 'ghost'}>
    <Accordion {...args} />
  </Surface>
);

export const AccordionAppearancesTemplate = (args: AccordionProps) => (
  <StoryDemoContainerStyled $direction="column" $gap="16px" $withBackground={false}>
    {ACCORDION_APPEARANCES.map((appearance) => (
      <Fragment key={appearance}>
        <StoryDemoDescription $textAlign="start" style={{ width: '100%' }}>
          {appearance}
        </StoryDemoDescription>
        <AccordionExample {...args} appearance={appearance}>
          <Accordion.Item title="Оплата">Оплатить заказ можно банковской картой при оформлении.</Accordion.Item>
          <Accordion.Item title="Доставка" defaultExpanded>
            Выберите удобный способ доставки при оформлении заказа.
          </Accordion.Item>
        </AccordionExample>
      </Fragment>
    ))}
  </StoryDemoContainerStyled>
);
