import { useId } from 'react';

import styled from 'styled-components';

import { StoryDemoContainer, StoryDemoDescription } from '#src/components/stories/StoryContainers';

import {
  Accordion,
  Button,
  CheckBox,
  CheckBoxGroup,
  FormItem,
  Input,
  type AccordionProps,
} from '@admiral-ds/admiral3-components';

import { cssToken } from '../../../theme/cssToken';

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

const DeliveryContent = styled.div`
  display: flex;
  flex-direction: column;
  gap: 16px;
`;

const DeliveryForm = styled.form`
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  gap: 12px;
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

export const AccordionPlaygroundTemplate = (args: AccordionProps) => {
  const postalCodeId = useId();

  return (
    <StoryDemoContainerStyled $direction="column" $gap="16px" $withBackground={false}>
      <StoryDemoDescription>
        Аккордеон — вертикальный список заголовков, которые, при нажатии, показывают контент находящийся под ними
      </StoryDemoDescription>
      <AccordionExample {...args}>
        <Accordion.Item title="Оплата" contentMaxHeight="100px">
          Оплатить заказ можно банковской картой при оформлении.
        </Accordion.Item>
        <Accordion.Item title="Доставка">
          <DeliveryContent>
            <CheckBoxGroup name="delivery-notifications" legend="Уведомления о доставке">
              <CheckBox value="sms">СМС</CheckBox>
              <CheckBox value="email">Электронная почта</CheckBox>
            </CheckBoxGroup>
            <DeliveryForm onSubmit={(event) => event.preventDefault()}>
              <FormItem label="Почтовый индекс" htmlFor={postalCodeId}>
                <Input id={postalCodeId} name="postal-code" inputMode="numeric" autoComplete="postal-code" />
              </FormItem>
              <Button type="reset" appearance="outline">
                Очистить
              </Button>
            </DeliveryForm>
          </DeliveryContent>
        </Accordion.Item>
        <Accordion.Item title="Возврат">Оформите возврат в личном кабинете.</Accordion.Item>
      </AccordionExample>
    </StoryDemoContainerStyled>
  );
};
