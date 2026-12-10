import type { ReactElement } from 'react';

import { accordionScenarios } from './accordion';
import { avatarScenarios } from './avatar';
import { badgeScenarios } from './badge';
import { badgeDotScenarios } from './badge-dot';
import { buttonScenarios } from './button';
import { buttonGroupScenarios } from './button-group';
import { checkBoxScenarios } from './check-box';
import { chipsScenarios } from './chips';
import { dividerScenarios } from './divider';
import { dropdownScenarios } from './dropdown';
import { fieldSetScenarios } from './field-set';
import { fileItemScenarios } from './file-item';
import { fileUploaderScenarios } from './file-uploader';
import { formItemScenarios } from './form-item';
import { hintScenarios } from './hint';
import { inlineEditScenarios } from './inline-edit';
import { inlineEditAreaScenarios } from './inline-edit-area';
import { inputScenarios } from './input';
import { inputSliderScenarios } from './input-slider';
import { inputSliderRangeScenarios } from './input-slider-range';
import { integrationScenarios } from './integration';
import { linkScenarios } from './link';
import { listScenarios } from './list';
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
  ...accordionScenarios,
  ...avatarScenarios,
  ...badgeScenarios,
  ...badgeDotScenarios,
  ...buttonScenarios,
  ...buttonGroupScenarios,
  ...checkBoxScenarios,
  ...chipsScenarios,
  ...dividerScenarios,
  ...dropdownScenarios,
  ...fieldSetScenarios,
  ...fileItemScenarios,
  ...fileUploaderScenarios,
  ...formItemScenarios,
  ...hintScenarios,
  ...inlineEditScenarios,
  ...inlineEditAreaScenarios,
  ...inputScenarios,
  ...inputSliderScenarios,
  ...inputSliderRangeScenarios,
  ...integrationScenarios,
  ...linkScenarios,
  ...listScenarios,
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
