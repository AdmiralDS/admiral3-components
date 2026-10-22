import { expect, test } from '@playwright/test';

import { getPlaygroundScenarioPath, getTabKey } from '../utils';

const scenarioId = 'modal/dialog-focus-spike';

test.describe('Native dialog focus spike', () => {
  test('selects the first focusable descendant and restores the opener', async ({ page }) => {
    await page.goto(getPlaygroundScenarioPath(scenarioId));
    await page.getByLabel('Initial focus mode').selectOption('first');
    await page.getByTestId('focus-parent-opener').click();
    await expect(page.getByTestId('focus-first')).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(page.getByTestId('focus-parent-opener')).toBeFocused();
  });

  test('allows the author to focus static content with tabindex=-1', async ({ page }) => {
    await page.goto(getPlaygroundScenarioPath(scenarioId));
    await page.getByLabel('Initial focus mode').selectOption('heading');
    await page.getByTestId('focus-parent-opener').click();
    await page.getByTestId('focus-heading').focus();
    await expect(page.getByTestId('focus-heading')).toBeFocused();
  });

  test('does not move Tab focus into the inert page', async ({ page, browserName }) => {
    await page.goto(getPlaygroundScenarioPath(scenarioId));
    await page.getByLabel('Initial focus mode').selectOption('first');
    await page.getByTestId('focus-parent-opener').click();

    await page.getByTestId('focus-remove-opener').focus();
    await page.keyboard.press(getTabKey(browserName));
    expect(
      await page.evaluate(() => {
        const active = document.activeElement;
        return active === document.body || active?.closest('[data-testid="focus-parent-dialog"]') !== null;
      }),
    ).toBe(true);

    await page.getByTestId('focus-first').focus();
    await page.keyboard.press(getTabKey(browserName, true));
    expect(
      await page.evaluate(() => {
        const active = document.activeElement;
        return active === document.body || active?.closest('[data-testid="focus-parent-dialog"]') !== null;
      }),
    ).toBe(true);
  });

  test('rejects a programmatic focus move to the inert background', async ({ page }) => {
    await page.goto(getPlaygroundScenarioPath(scenarioId));
    await page.getByTestId('focus-parent-opener').click();
    await page.getByTestId('focus-outside-programmatically').click();

    await expect(page.getByTestId('focus-outside-programmatically')).toBeFocused();
    await expect(page.getByTestId('focus-parent-opener')).not.toBeFocused();
  });

  test('observes programmatic focus isolation for a nested dialog', async ({ page, browserName }) => {
    await page.goto(getPlaygroundScenarioPath(scenarioId));
    await page.getByTestId('focus-parent-opener').click();
    await page.getByTestId('focus-open-child').click();
    await expect(page.getByTestId('focus-child-first')).toBeFocused();

    await page.getByTestId('focus-parent-programmatically').click();
    if (browserName === 'webkit') {
      await expect(page.getByTestId('focus-first')).toBeFocused();
    } else {
      expect(
        await page.evaluate(() => document.activeElement?.closest('[data-testid="focus-child-dialog"]') !== null),
      ).toBe(true);
    }
    await page.getByTestId('focus-child-close').click();
    expect(
      await page.evaluate(() => {
        const active = document.activeElement;
        return active === document.body || active?.closest('[data-testid="focus-parent-dialog"]') !== null;
      }),
    ).toBe(true);
  });

  test('focuses the dialog when it has no focusable descendants', async ({ page }) => {
    await page.goto(getPlaygroundScenarioPath(scenarioId));
    await page.getByLabel('Initial focus mode').selectOption('empty');
    await page.getByTestId('focus-parent-opener').click();
    await expect(page.getByTestId('focus-parent-dialog')).toBeFocused();
  });

  test('cannot natively restore focus when the opener was removed', async ({ page }) => {
    await page.goto(getPlaygroundScenarioPath(scenarioId));
    await page.getByTestId('focus-parent-opener').click();
    await page.getByTestId('focus-remove-opener').click();
    await page.getByTestId('focus-last').click();

    await expect(page.getByTestId('focus-parent-dialog')).not.toHaveAttribute('open', '');
    await expect(page.getByTestId('outside-focus-target')).not.toBeFocused();
    expect(
      await page.evaluate(() => {
        const active = document.activeElement as HTMLElement;
        return active === document.body || active.closest('dialog:not([open])') !== null;
      }),
    ).toBe(true);
  });
});
