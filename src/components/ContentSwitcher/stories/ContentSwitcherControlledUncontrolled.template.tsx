import { useState } from 'react';

import { ContentSwitcher } from '@admiral-ds/admiral3-components';

import { CONTENT_SWITCHER_STORY_ITEMS } from './constants';
import { StoryDemoContainer, StoryDemoDescription } from '../../stories/StoryContainers';

const renderItems = () =>
  CONTENT_SWITCHER_STORY_ITEMS.map(({ value, label }) => (
    <ContentSwitcher.Item key={value} value={value}>
      {label}
    </ContentSwitcher.Item>
  ));

export const ContentSwitcherControlledUncontrolledTemplate = () => {
  const [value, setValue] = useState('list');

  const handleChange = (value: string) => {
    //eslint-disable-next-line no-console
    console.log(value);
    setValue(value);
  };

  return (
    <StoryDemoContainer $direction="column" $gap="24px" $withBackground={false}>
      <StoryDemoDescription>
        Controlled · <code>value</code> и <code>onChange</code>
      </StoryDemoDescription>
      <ContentSwitcher aria-label="Управляемый выбор вида данных" value={value} onChange={handleChange}>
        {renderItems()}
      </ContentSwitcher>
      <StoryDemoDescription>
        Uncontrolled · <code>defaultValue</code>
      </StoryDemoDescription>
      <ContentSwitcher aria-label="Неуправляемый выбор вида данных" defaultValue="grid">
        {renderItems()}
      </ContentSwitcher>
    </StoryDemoContainer>
  );
};
