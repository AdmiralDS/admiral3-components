import type { ComponentProps } from 'react';

import { InlineEdit } from '@admiral-ds/admiral3-components';

import {
  VisualGroup,
  VisualGroups,
  VisualGroupTitle,
  VisualLayout,
  VisualSample,
  VisualSamples,
  VisualSection,
  VisualTitle,
} from './VisualLayout';
import { INLINE_EDIT_DIMENSIONS } from '../../../src/components/InlineEdit/constants';

type Variant = { label: string; props: ComponentProps<typeof InlineEdit> };
const VARIANTS: Variant[] = INLINE_EDIT_DIMENSIONS.flatMap((dimension) =>
  (dimension === 'l' || dimension === 'xl' ? [true] : [false, true]).map((bold) => ({
    label: `${dimension} ${bold ? 'Bold' : 'Regular'}`,
    props: { dimension, bold },
  })),
);
const STATES: Variant[] = [
  { label: 'label and description', props: { label: 'Название', description: 'Пояснение' } },
  { label: 'error', props: { label: 'Название', status: 'error', description: 'Проверьте значение' } },
  { label: 'empty', props: { defaultValue: '', placeholder: 'Добавить текст' } },
  { label: 'disabled', props: { disabled: true } },
  { label: 'readOnly', props: { readOnly: true } },
  {
    label: 'long text',
    props: { defaultValue: 'Длинный текст для проверки переноса и высоты редактора. Ещё одна строка текста.' },
  },
  { label: 'success', props: { label: 'Название', status: 'success', description: 'Значение проверено' } },
];
const matrix = (variants: Variant[]) => (
  <VisualGroups>
    {variants.map(({ label, props }) => (
      <VisualGroup key={label}>
        <VisualGroupTitle>{label}</VisualGroupTitle>
        <VisualSamples>
          <VisualSample>
            <InlineEdit defaultValue="Editable text" {...props} />
          </VisualSample>
          <VisualSample>
            <InlineEdit defaultValue="Editable text" {...props} defaultEditing editWidth={320} />
          </VisualSample>
        </VisualSamples>
      </VisualGroup>
    ))}
  </VisualGroups>
);
export const InlineEditVisualTemplate = () => (
  <VisualLayout>
    <VisualSection>
      <VisualTitle>Sizes and appearances</VisualTitle>
      {matrix(VARIANTS)}
    </VisualSection>
    <VisualSection>
      <VisualTitle>States</VisualTitle>
      {matrix(STATES)}
    </VisualSection>
  </VisualLayout>
);
