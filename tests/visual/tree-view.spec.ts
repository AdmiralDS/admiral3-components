import { themeModes } from '@admiral-ds/admiral3-tokens';
import { expect, test } from '@playwright/test';

import { VISUAL_SCENARIO_IDS } from '../../playground/scenarios/visual/manifest';
import { TREE_VIEW_DIMENSIONS } from '../../src/components/TreeView/constants';

for (const theme of themeModes) {
  test(`TreeView interactive states / ${theme}`, async ({ page }) => {
    await page.addInitScript((mode) => window.localStorage.setItem('admiral-playground-theme', mode), theme);
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto(`/?scenario=${encodeURIComponent(VISUAL_SCENARIO_IDS.treeView)}`);
    await page.evaluate(() => document.fonts.ready);

    for (const dimension of TREE_VIEW_DIMENSIONS) {
      const tree = page.getByRole('tree', { name: `Дерево ${dimension}`, exact: true });
      const row = tree.getByRole('treeitem', { name: 'Документы', exact: true });
      await row.hover();
      await expect(tree).toHaveScreenshot(`tree-view-${theme}-${dimension}-hover.png`);
      await page.mouse.down();
      try {
        await expect(tree).toHaveScreenshot(`tree-view-${theme}-${dimension}-press.png`);
      } finally {
        await page.mouse.up();
      }
      await page.mouse.move(0, 0);
      await page.keyboard.press('Tab');
      await row.focus();
      await expect(tree).toHaveScreenshot(`tree-view-${theme}-${dimension}-focus.png`);
    }
  });
}
