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
  height: 200px;
  justify-content: flex-start;
`;

export const AccordionExample = (args: AccordionProps) => (
  <Surface $contrast={args.appearance === 'ghost'}>
    <Accordion {...args} />
  </Surface>
);

export const AccordionChevronLeftTemplate = (args: AccordionProps) => (
  <StoryDemoContainerStyled $direction="column" $gap="16px" $withBackground={false}>
    <StoryDemoDescription>
      По умолчанию шеврон расположен справа. Чтобы показать его слева, задайте секции{' '}
      <code>chevronPosition="left"</code>.
    </StoryDemoDescription>
    <AccordionExample {...args}>
      <Accordion.Item title="Доставка" chevronPosition="left">
        Выберите удобный способ доставки при оформлении заказа.
      </Accordion.Item>
    </AccordionExample>
  </StoryDemoContainerStyled>
);
