import { expect, test } from '@playwright/test';

import { getPlaygroundScenarioPath, getTabKey } from '../utils';

const scenarioIds = {
  default: 'modal/default',
  focus: 'modal/focus',
  nested: 'modal/nested',
  scrollableContent: 'modal/scrollable-content',
  scrollLock: 'modal/scroll-lock',
  portalledContent: 'modal/portalled-content',
} as const;

test.describe('Modal playground', () => {
  test('opens an accessible dialog and restores focus after the close button is pressed', async ({ page }) => {
    await page.goto(getPlaygroundScenarioPath(scenarioIds.default));

    const opener = page.getByRole('button', { name: 'Открыть Modal с двумя кнопками' });
    await opener.click();

    const dialog = page.getByRole('dialog', { name: 'Заголовок модального окна' });
    await expect(dialog).toBeVisible();
    await expect(dialog).toHaveAttribute('aria-modal', 'true');
    await expect(dialog.getByRole('heading', { level: 2, name: 'Заголовок модального окна' })).toBeVisible();

    await page.getByRole('button', { name: 'Закрыть' }).click();
    await expect(dialog).toHaveCount(0);
    await expect(opener).toBeFocused();
  });

  test('handles Escape and outside presses without treating an inside press as dismissal', async ({ page }) => {
    await page.goto(getPlaygroundScenarioPath(scenarioIds.default));

    const opener = page.getByRole('button', { name: 'Открыть Modal с двумя кнопками' });
    await opener.click();
    const dialog = page.getByRole('dialog', { name: 'Заголовок модального окна' });

    await dialog.getByText(/Lorem ipsum dolor sit amet/).click();
    await expect(dialog).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(dialog).toHaveCount(0);
    await expect(opener).toBeFocused();

    await opener.click();
    const overlay = dialog.locator('xpath=..');
    await overlay.click({ position: { x: 4, y: 4 } });
    await expect(dialog).toHaveCount(0);
  });

  test('initializes focus and wraps keyboard navigation at both Modal boundaries', async ({ page, browserName }) => {
    await page.goto(getPlaygroundScenarioPath(scenarioIds.focus));
    await page.getByRole('button', { name: 'Открыть с обычным возвратом фокуса' }).click();

    let dialog = page.getByRole('dialog', { name: 'Управление фокусом' });
    await expect(dialog).toBeFocused();
    await dialog.getByRole('button', { name: 'Закрыть' }).first().click();

    await page.getByRole('button', { name: 'Открыть с заданным начальным фокусом' }).click();
    dialog = page.getByRole('dialog', { name: 'Управление фокусом' });
    const preferredAction = page.getByRole('button', { name: 'Предпочтительное действие' });
    const closeButton = dialog.getByRole('button', { name: 'Закрыть' }).last();
    await expect(preferredAction).toBeFocused();

    await page.keyboard.press(getTabKey(browserName, true));
    await expect(closeButton).toBeFocused();
    await page.keyboard.press(getTabKey(browserName));
    await expect(preferredAction).toBeFocused();
  });

  test('supports default, configured and prevented focus restoration', async ({ page }) => {
    await page.goto(getPlaygroundScenarioPath(scenarioIds.focus));

    const defaultOpener = page.getByRole('button', { name: 'Открыть с обычным возвратом фокуса' });
    await defaultOpener.click();
    await page
      .getByRole('dialog', { name: 'Управление фокусом' })
      .getByRole('button', { name: 'Закрыть' })
      .first()
      .click();
    await expect(defaultOpener).toBeFocused();

    const customOpener = page.getByRole('button', { name: 'Открыть с заданным возвратом фокуса' });
    const customTarget = page.getByRole('button', { name: 'Заданная цель возврата' });
    await customOpener.click();
    await page
      .getByRole('dialog', { name: 'Управление фокусом' })
      .getByRole('button', { name: 'Закрыть' })
      .first()
      .click();
    await expect(customTarget).toBeFocused();

    const preventedOpener = page.getByRole('button', { name: 'Открыть без возврата фокуса' });
    await preventedOpener.click();
    await page
      .getByRole('dialog', { name: 'Управление фокусом' })
      .getByRole('button', { name: 'Закрыть' })
      .first()
      .click();
    await expect(preventedOpener).not.toBeFocused();
    await expect(customTarget).not.toBeFocused();
  });

  test('closes only the topmost nested Modal and keeps scroll locked for the parent', async ({ page }) => {
    await page.goto(getPlaygroundScenarioPath(scenarioIds.nested));
    await page.getByRole('button', { name: 'Открыть Modal', exact: true }).click();
    const parent = page.getByRole('dialog', { name: 'Родительское модальное окно' });
    await page.getByRole('button', { name: 'Открыть вложенный Modal' }).click();
    const child = page.getByRole('dialog', { name: 'Вложенное модальное окно' });

    await expect(parent).toBeVisible();
    await expect(child).toBeVisible();
    await expect(page.locator('body')).toHaveCSS('overflow', 'hidden');

    await page.keyboard.press('Escape');
    await expect(child).toHaveCount(0);
    await expect(parent).toBeVisible();
    await expect(page.locator('body')).toHaveCSS('overflow', 'hidden');

    await page.keyboard.press('Escape');
    await expect(parent).toHaveCount(0);
    await expect(page.locator('body')).not.toHaveCSS('overflow', 'hidden');
  });

  test('supports interaction with content portalled from the Modal React tree', async ({ page }) => {
    await page.goto(getPlaygroundScenarioPath(scenarioIds.portalledContent));
    await page.getByRole('button', { name: 'Открыть Modal с Hint' }).click();
    const dialog = page.getByRole('dialog', { name: 'Modal с портальным содержимым' });

    await dialog.getByRole('button', { name: 'Открыть Hint' }).click();
    const hint = page.getByRole('dialog', { name: 'Открыть Hint' });
    const hintAction = hint.getByRole('button', { name: 'Выполнить действие' });
    await expect(hint).toBeVisible();
    expect(await hint.evaluate((element) => element.closest('[aria-modal="true"]'))).toBeNull();

    await hintAction.click();
    await expect(hintAction).toBeFocused();
    await expect(page.getByText('Действие в Hint выполнено: 1')).toBeVisible();
    await expect(dialog).toBeVisible();

    await page.keyboard.press('Escape');
    await expect(hint).toHaveCount(0);
    await expect(dialog).toBeVisible();
  });

  test('scrolls long Modal content without scrolling the document', async ({ page }) => {
    await page.goto(getPlaygroundScenarioPath(scenarioIds.scrollableContent));
    await page.getByRole('button', { name: 'Открыть Modal с прокручиваемым содержимым' }).click();

    const content = page.getByTestId('modal-scroll-content');
    await expect(content).toBeVisible();
    expect(await content.evaluate((element) => element.scrollHeight > element.clientHeight)).toBe(true);

    const documentScrollBefore = await page.evaluate(() => window.scrollY);
    await content.hover();
    await page.mouse.wheel(0, 600);
    await expect.poll(() => content.evaluate((element) => element.scrollTop)).toBeGreaterThan(0);
    expect(await page.evaluate(() => window.scrollY)).toBe(documentScrollBefore);
  });

  test('locks page scroll, compensates the fixed helper and restores styles after closing', async ({ page }) => {
    await page.goto(getPlaygroundScenarioPath(scenarioIds.scrollLock));
    await page.evaluate(() => window.scrollTo(0, 400));
    const lockedScrollY = await page.evaluate(() => window.scrollY);
    expect(lockedScrollY).toBeGreaterThan(0);

    const header = page.getByTestId('fixed-header');
    const paddingBefore = await header.evaluate((element) =>
      Number.parseFloat(getComputedStyle(element).paddingInlineEnd),
    );
    await page.getByRole('button', { name: 'Открыть Modal' }).evaluate((button) => {
      if (button instanceof HTMLButtonElement) button.click();
    });

    await expect(page.locator('body')).toHaveCSS('overflow', 'hidden');
    expect(await page.evaluate(() => window.scrollY)).toBe(lockedScrollY);
    const paddingDuring = await header.evaluate((element) =>
      Number.parseFloat(getComputedStyle(element).paddingInlineEnd),
    );
    expect(paddingDuring).toBeGreaterThanOrEqual(paddingBefore);

    await page.mouse.move(4, 200);
    await page.mouse.wheel(0, 600);
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(lockedScrollY);

    await page.getByRole('button', { name: 'Закрыть' }).click();
    await expect(page.locator('body')).not.toHaveCSS('overflow', 'hidden');
    await expect
      .poll(() => header.evaluate((element) => Number.parseFloat(getComputedStyle(element).paddingInlineEnd)))
      .toBe(paddingBefore);
  });
});
