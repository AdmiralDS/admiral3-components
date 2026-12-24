import { themeModes } from '@admiral-ds/admiral3-tokens';
import { expect, test } from '@playwright/test';

import { VISUAL_SCENARIO_IDS } from '../../playground/scenarios/visual/manifest';
import { ACCORDION_APPEARANCES } from '../../src/components/Accordion/constants';

for (const theme of themeModes) {
  test(`Accordion interactive states / ${theme}`, async ({ page }) => {
    await page.addInitScript((mode) => window.localStorage.setItem('admiral-playground-theme', mode), theme);
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto(`/?scenario=${encodeURIComponent(VISUAL_SCENARIO_IDS.accordion)}`);
    await page.evaluate(() => document.fonts.ready);

    for (const appearance of ACCORDION_APPEARANCES) {
      const sample = page.locator(`[data-accordion-visual="${appearance}-m"]`);
      const trigger = sample.getByRole('button', { name: 'Открытая секция' });
      const hoveredTrigger = trigger.and(page.locator('button:hover'));
      await sample.scrollIntoViewIfNeeded();
      await trigger.hover();
      await expect(hoveredTrigger).toHaveCount(1);
      await expect(sample).toHaveScreenshot(`accordion-${theme}-${appearance}-hover.png`);
      await expect(hoveredTrigger).toHaveCount(1);
      await page.mouse.down();
      try {
        await expect(trigger.and(page.locator('button:active'))).toHaveCount(1);
        await expect(sample).toHaveScreenshot(`accordion-${theme}-${appearance}-press.png`);
      } finally {
        await page.mouse.up();
      }
    }
  });
}
