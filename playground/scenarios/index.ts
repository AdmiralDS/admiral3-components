import type { ReactElement } from 'react';

import { avatarScenarios } from './avatar';
import { badgeScenarios } from './badge';
import { badgeDotScenarios } from './badge-dot';
import { buttonScenarios } from './button';
import { buttonGroupScenarios } from './button-group';
import { checkBoxScenarios } from './check-box';
import { chipsScenarios } from './chips';
import { dividerScenarios } from './divider';
import { fieldSetScenarios } from './field-set';
import { formItemScenarios } from './form-item';
import { hintScenarios } from './hint';
import { inputScenarios } from './input';
import { inputSliderScenarios } from './input-slider';
import { inputSliderRangeScenarios } from './input-slider-range';
import { integrationScenarios } from './integration';
import { linkScenarios } from './link';
import { listScenarios } from './list';
import { modalScenarios } from './modal';
import { modalDialogFocusSpikeScenarios } from './modal-dialog-focus-spike';
import { modalDialogScrollSpikeScenarios } from './modal-dialog-scroll-spike';
import { modalDialogSpikeScenarios } from './modal-dialog-spike';
import { pillsScenarios } from './pills';
import { progressHeaderScenarios } from './progress-header';
import { progressPageScenarios } from './progress-page';
import { pulseScenarios } from './pulse';
import { radioButtonScenarios } from './radio-button';
import { skeletonScenarios } from './skeleton';
import { sliderScenarios } from './slider';
import { sliderRangeScenarios } from './slider-range';
import { spinnerScenarios } from './spinner';
import { stepperScenarios } from './stepper';
import { stepperProgressScenarios } from './stepper-progress';
import { tagScenarios } from './tag';
import { textAreaScenarios } from './text-area';
import { toggleScenarios } from './toggle';
import { tooltipScenarios } from './tooltip';
import { visualScenarios } from './visual';

export type PlaygroundScenario = {
  id: string;
  title: string;
  visual?: boolean;
  render: () => ReactElement;
};

export const playgroundScenarios = [
  ...avatarScenarios,
  ...badgeScenarios,
  ...badgeDotScenarios,
  ...buttonScenarios,
  ...buttonGroupScenarios,
  ...checkBoxScenarios,
  ...chipsScenarios,
  ...dividerScenarios,
  ...fieldSetScenarios,
  ...formItemScenarios,
  ...hintScenarios,
  ...inputScenarios,
  ...inputSliderScenarios,
  ...inputSliderRangeScenarios,
  ...integrationScenarios,
  ...linkScenarios,
  ...listScenarios,
  ...modalScenarios,
  ...modalDialogFocusSpikeScenarios,
  ...modalDialogScrollSpikeScenarios,
  ...modalDialogSpikeScenarios,
  ...pillsScenarios,
  ...progressHeaderScenarios,
  ...progressPageScenarios,
  ...pulseScenarios,
  ...radioButtonScenarios,
  ...skeletonScenarios,
  ...sliderScenarios,
  ...sliderRangeScenarios,
  ...spinnerScenarios,
  ...stepperScenarios,
  ...stepperProgressScenarios,
  ...tagScenarios,
  ...textAreaScenarios,
  ...toggleScenarios,
  ...tooltipScenarios,
  ...visualScenarios,
];
