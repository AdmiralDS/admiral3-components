import type { PlaygroundScenario } from '../index';
import { AccordionVisualTemplate } from './AccordionVisual.template';
import { AvatarVisualTemplate } from './AvatarVisual.template';
import { BadgeDotVisualTemplate } from './BadgeDotVisual.template';
import { BadgeVisualTemplate } from './BadgeVisual.template';
import { ButtonGroupVisualTemplate } from './ButtonGroupVisual.template';
import { ButtonVisualTemplate } from './ButtonVisual.template';
import { CheckBoxVisualTemplate } from './CheckBoxVisual.template';
import { ChipVisualTemplate } from './ChipVisual.template';
import { DividerVisualTemplate } from './DividerVisual.template';
import { DropdownVisualTemplate } from './DropdownVisual.template';
import { FieldSetVisualTemplate } from './FieldSetVisual.template';
import { FileItemVisualTemplate } from './FileItemVisual.template';
import { FileUploaderVisualTemplate } from './FileUploaderVisual.template';
import { FilterChipsVisualTemplate } from './FilterChipsVisual.template';
import { FormItemVisualTemplate } from './FormItemVisual.template';
import { HintVisualTemplate } from './HintVisual.template';
import { InlineEditAreaVisualTemplate } from './InlineEditAreaVisual.template';
import { InlineEditVisualTemplate } from './InlineEditVisual.template';
import { InputSliderRangeVisualTemplate } from './InputSliderRangeVisual.template';
import { InputSliderVisualTemplate } from './InputSliderVisual.template';
import { InputVisualTemplate } from './InputVisual.template';
import { LinkVisualTemplate } from './LinkVisual.template';
import { ListVisualTemplate } from './ListVisual.template';
import { VISUAL_SCENARIO_IDS } from './manifest';
import { PillsVisualTemplate } from './PillsVisual.template';
import { ProgressHeaderVisualTemplate } from './ProgressHeaderVisual.template';
import { ProgressPageVisualTemplate } from './ProgressPageVisual.template';
import { PulseVisualTemplate } from './PulseVisual.template';
import { RadioButtonVisualTemplate } from './RadioButtonVisual.template';
import { RemovableChipVisualTemplate } from './RemovableChipVisual.template';
import { SelectableChipVisualTemplate } from './SelectableChipVisual.template';
import { SkeletonVisualTemplate } from './SkeletonVisual.template';
import { SliderRangeVisualTemplate } from './SliderRangeVisual.template';
import { SliderVisualTemplate } from './SliderVisual.template';
import { SpinnerVisualTemplate } from './SpinnerVisual.template';
import { StepperProgressVisualTemplate } from './StepperProgressVisual.template';
import { StepperVisualTemplate } from './StepperVisual.template';
import { TagVisualTemplate } from './TagVisual.template';
import { TextAreaVisualTemplate } from './TextAreaVisual.template';
import { ToggleVisualTemplate } from './ToggleVisual.template';
import { TooltipVisualTemplate } from './TooltipVisual.template';

export const visualScenarios: PlaygroundScenario[] = [
  {
    id: VISUAL_SCENARIO_IDS.accordion,
    title: 'Visual / Accordion',
    visual: true,
    render: () => <AccordionVisualTemplate />,
  },
  { id: VISUAL_SCENARIO_IDS.avatar, title: 'Visual / Avatar', visual: true, render: () => <AvatarVisualTemplate /> },
  { id: VISUAL_SCENARIO_IDS.badge, title: 'Visual / Badge', visual: true, render: () => <BadgeVisualTemplate /> },
  {
    id: VISUAL_SCENARIO_IDS.badgeDot,
    title: 'Visual / BadgeDot',
    visual: true,
    render: () => <BadgeDotVisualTemplate />,
  },
  { id: VISUAL_SCENARIO_IDS.button, title: 'Visual / Button', visual: true, render: () => <ButtonVisualTemplate /> },
  {
    id: VISUAL_SCENARIO_IDS.buttonGroup,
    title: 'Visual / ButtonGroup',
    visual: true,
    render: () => <ButtonGroupVisualTemplate />,
  },
  {
    id: VISUAL_SCENARIO_IDS.checkBox,
    title: 'Visual / CheckBox',
    visual: true,
    render: () => <CheckBoxVisualTemplate />,
  },
  { id: VISUAL_SCENARIO_IDS.chip, title: 'Visual / Chip', visual: true, render: () => <ChipVisualTemplate /> },
  { id: VISUAL_SCENARIO_IDS.divider, title: 'Visual / Divider', visual: true, render: () => <DividerVisualTemplate /> },
  {
    id: VISUAL_SCENARIO_IDS.dropdown,
    title: 'Visual / Dropdown',
    visual: true,
    render: () => <DropdownVisualTemplate />,
  },
  {
    id: VISUAL_SCENARIO_IDS.fieldSet,
    title: 'Visual / FieldSet',
    visual: true,
    render: () => <FieldSetVisualTemplate />,
  },
  {
    id: VISUAL_SCENARIO_IDS.fileItem,
    title: 'Visual / FileItem',
    visual: true,
    render: () => <FileItemVisualTemplate />,
  },
  {
    id: VISUAL_SCENARIO_IDS.fileUploader,
    title: 'Visual / FileUploader',
    visual: true,
    render: () => <FileUploaderVisualTemplate />,
  },
  {
    id: VISUAL_SCENARIO_IDS.filterChips,
    title: 'Visual / FilterChips',
    visual: true,
    render: () => <FilterChipsVisualTemplate />,
  },
  {
    id: VISUAL_SCENARIO_IDS.formItem,
    title: 'Visual / FormItem',
    visual: true,
    render: () => <FormItemVisualTemplate />,
  },
  { id: VISUAL_SCENARIO_IDS.hint, title: 'Visual / Hint', visual: true, render: () => <HintVisualTemplate /> },
  {
    id: VISUAL_SCENARIO_IDS.inlineEdit,
    title: 'Visual / InlineEdit',
    visual: true,
    render: () => <InlineEditVisualTemplate />,
  },
  {
    id: VISUAL_SCENARIO_IDS.inlineEditArea,
    title: 'Visual / InlineEditArea',
    visual: true,
    render: () => <InlineEditAreaVisualTemplate />,
  },
  { id: VISUAL_SCENARIO_IDS.input, title: 'Visual / Input', visual: true, render: () => <InputVisualTemplate /> },
  {
    id: VISUAL_SCENARIO_IDS.inputSlider,
    title: 'Visual / InputSlider',
    visual: true,
    render: () => <InputSliderVisualTemplate />,
  },
  {
    id: VISUAL_SCENARIO_IDS.inputSliderRange,
    title: 'Visual / InputSliderRange',
    visual: true,
    render: () => <InputSliderRangeVisualTemplate />,
  },
  { id: VISUAL_SCENARIO_IDS.link, title: 'Visual / Link', visual: true, render: () => <LinkVisualTemplate /> },
  { id: VISUAL_SCENARIO_IDS.list, title: 'Visual / List', visual: true, render: () => <ListVisualTemplate /> },
  { id: VISUAL_SCENARIO_IDS.pills, title: 'Visual / Pills', visual: true, render: () => <PillsVisualTemplate /> },
  {
    id: VISUAL_SCENARIO_IDS.progressHeader,
    title: 'Visual / ProgressHeader',
    visual: true,
    render: () => <ProgressHeaderVisualTemplate />,
  },
  {
    id: VISUAL_SCENARIO_IDS.progressPage,
    title: 'Visual / ProgressPage',
    visual: true,
    render: () => <ProgressPageVisualTemplate />,
  },
  { id: VISUAL_SCENARIO_IDS.pulse, title: 'Visual / Pulse', visual: true, render: () => <PulseVisualTemplate /> },
  {
    id: VISUAL_SCENARIO_IDS.radioButton,
    title: 'Visual / RadioButton',
    visual: true,
    render: () => <RadioButtonVisualTemplate />,
  },
  {
    id: VISUAL_SCENARIO_IDS.removableChip,
    title: 'Visual / RemovableChip',
    visual: true,
    render: () => <RemovableChipVisualTemplate />,
  },
  {
    id: VISUAL_SCENARIO_IDS.selectableChip,
    title: 'Visual / SelectableChip',
    visual: true,
    render: () => <SelectableChipVisualTemplate />,
  },
  {
    id: VISUAL_SCENARIO_IDS.skeleton,
    title: 'Visual / Skeleton',
    visual: true,
    render: () => <SkeletonVisualTemplate />,
  },
  { id: VISUAL_SCENARIO_IDS.slider, title: 'Visual / Slider', visual: true, render: () => <SliderVisualTemplate /> },
  {
    id: VISUAL_SCENARIO_IDS.sliderRange,
    title: 'Visual / SliderRange',
    visual: true,
    render: () => <SliderRangeVisualTemplate />,
  },
  { id: VISUAL_SCENARIO_IDS.spinner, title: 'Visual / Spinner', visual: true, render: () => <SpinnerVisualTemplate /> },
  { id: VISUAL_SCENARIO_IDS.stepper, title: 'Visual / Stepper', visual: true, render: () => <StepperVisualTemplate /> },
  {
    id: VISUAL_SCENARIO_IDS.stepperProgress,
    title: 'Visual / StepperProgress',
    visual: true,
    render: () => <StepperProgressVisualTemplate />,
  },
  { id: VISUAL_SCENARIO_IDS.tag, title: 'Visual / Tag', visual: true, render: () => <TagVisualTemplate /> },
  {
    id: VISUAL_SCENARIO_IDS.textArea,
    title: 'Visual / TextArea',
    visual: true,
    render: () => <TextAreaVisualTemplate />,
  },
  { id: VISUAL_SCENARIO_IDS.toggle, title: 'Visual / Toggle', visual: true, render: () => <ToggleVisualTemplate /> },
  { id: VISUAL_SCENARIO_IDS.tooltip, title: 'Visual / Tooltip', visual: true, render: () => <TooltipVisualTemplate /> },
];
