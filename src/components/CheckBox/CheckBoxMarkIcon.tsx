import MinusMIcon from './assets/Minus_M.svg?react';
import MinusSIcon from './assets/Minus_S.svg?react';
import MinusXsIcon from './assets/Minus_XS.svg?react';
import SuccessMIcon from './assets/Success_M.svg?react';
import SuccessSIcon from './assets/Success_S.svg?react';
import SuccessXsIcon from './assets/Success_XS.svg?react';
import type { StyledCheckBoxProps } from './types';

const SUCCESS_ICONS = { m: SuccessMIcon, s: SuccessSIcon, xs: SuccessXsIcon };
const MINUS_ICONS = { m: MinusMIcon, s: MinusSIcon, xs: MinusXsIcon };

export const CheckBoxMarkIcon = ({
  dimension,
  indeterminate,
}: {
  dimension: StyledCheckBoxProps['$dimension'];
  indeterminate: boolean;
}) => {
  const StateIcon = indeterminate ? MINUS_ICONS[dimension] : SUCCESS_ICONS[dimension];

  return <StateIcon data-icon={indeterminate ? 'minus' : 'success'} />;
};
