import { expect, test } from '@playwright/test';

import { getPlaygroundScenarioPath } from '../utils';

const scenarioId = 'modal/dialog-spike';

test.describe('Native dialog technical spike', () => {
  test('opens nested dialogs and Escape closes only the top dialog', async ({ page }) => {
    await page.goto(getPlaygroundScenarioPath(scenarioId));

    const parent = page.getByTestId('parent-dialog');
    const child = page.getByTestId('child-dialog');

    await page.getByTestId('parent-open-trigger').click();
    await expect(parent).toBeVisible();
    await expect(parent).toHaveAttribute('open', '');

    await page.getByTestId('child-open-trigger').click();
    await expect(child).toBeVisible();
    await expect(child).toHaveAttribute('open', '');
    await expect(parent).toHaveAttribute('open', '');

    await page.keyboard.press('Escape');

    await expect(child).not.toHaveAttribute('open', '');
    await expect(parent).toHaveAttribute('open', '');
    await expect(page.getByTestId('dialog-event-log').first()).toContainText('[child] cancel');
  });
});
