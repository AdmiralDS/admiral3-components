import { expect, test } from '@playwright/test';

import { getPlaygroundScenarioPath } from '../utils';

const scenarioId = 'modal/dialog-spike';

test.describe('Native dialog technical spike', () => {
  test('shows why a body portal is incompatible with a modal dialog top layer', async ({ page }) => {
    await page.goto(getPlaygroundScenarioPath(scenarioId));

    await page.getByLabel('Floating portal внутри dialog').uncheck();
    await page.getByTestId('parent-open-trigger').click();
    await page.getByTestId('parent-hint-trigger').click();

    const hint = page.getByTestId('parent-hint');
    await expect(hint).toBeAttached();
    expect(await hint.evaluate((element) => element.closest('dialog'))).toBeNull();
    expect(
      await hint.evaluate((element) => element.parentElement?.parentElement?.parentElement === document.body),
    ).toBe(true);
  });

  test('keeps an interactive Hint in the parent dialog top-layer subtree', async ({ page }) => {
    await page.goto(getPlaygroundScenarioPath(scenarioId));

    const parent = page.getByTestId('parent-dialog');
    await page.getByTestId('parent-open-trigger').click();
    await page.getByTestId('parent-hint-trigger').click();

    const hint = page.getByTestId('parent-hint');
    await expect(hint).toBeVisible();
    expect(await hint.evaluate((element) => element.closest('dialog')?.dataset.dialogId)).toBe('parent');

    await page.getByTestId('parent-hint-action').click();
    await expect(page.getByTestId('parent-hint-activation-count')).toHaveText('Срабатываний: 1');

    await page.keyboard.press('Escape');
    await expect(hint).toHaveCount(0);
    await expect(parent).toHaveAttribute('open', '');
    await expect(page.getByTestId('parent-hint-trigger')).toBeFocused();
  });

  test('uses the nested dialog portal host and consumes Hint Escape before Modal Escape', async ({ page }) => {
    await page.goto(getPlaygroundScenarioPath(scenarioId));

    const parent = page.getByTestId('parent-dialog');
    const child = page.getByTestId('child-dialog');
    await page.getByTestId('parent-open-trigger').click();
    await page.getByTestId('child-open-trigger').click();
    await page.getByTestId('child-hint-trigger').click();

    const hint = page.getByTestId('child-hint');
    await expect(hint).toBeVisible();
    expect(await hint.evaluate((element) => element.closest('dialog')?.dataset.dialogId)).toBe('child');
    await page.getByTestId('child-hint-action').click();
    await expect(page.getByTestId('child-hint-activation-count')).toHaveText('Срабатываний: 1');

    await page.keyboard.press('Escape');
    await expect(hint).toHaveCount(0);
    await expect(child).toHaveAttribute('open', '');
    await expect(parent).toHaveAttribute('open', '');

    await page.keyboard.press('Escape');
    await expect(child).not.toHaveAttribute('open', '');
    await expect(parent).toHaveAttribute('open', '');
  });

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

  test('consumes Escape without closing when closeOnEscapeKeyDown is false', async ({ page }) => {
    await page.goto(getPlaygroundScenarioPath(scenarioId));
    await page.getByLabel('closeOnEscapeKeyDown').uncheck();
    await page.getByTestId('parent-open-trigger').click();
    await page.keyboard.press('Escape');

    await expect(page.getByTestId('parent-dialog')).toHaveAttribute('open', '');
    await expect(page.getByTestId('dialog-event-log').first()).toContainText('[parent] cancel');
  });

  test('closes only through the custom backdrop handler when outside click is enabled', async ({ page }) => {
    await page.goto(getPlaygroundScenarioPath(scenarioId));
    await page.getByTestId('parent-open-trigger').click();
    await page.mouse.click(5, 5);

    await expect(page.getByTestId('parent-dialog')).not.toHaveAttribute('open', '');
    await expect(page.getByTestId('dialog-event-log').first()).toContainText('[parent] outside pointerdown');
  });

  test('blocks backdrop dismissal when closeOnOutsideClick is false', async ({ page }) => {
    await page.goto(getPlaygroundScenarioPath(scenarioId));
    await page.getByLabel('closeOnOutsideClick').uncheck();
    await page.getByTestId('parent-open-trigger').click();
    await page.mouse.click(5, 5);

    await expect(page.getByTestId('parent-dialog')).toHaveAttribute('open', '');
  });
});
