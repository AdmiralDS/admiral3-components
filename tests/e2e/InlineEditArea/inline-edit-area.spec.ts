import { expect, test } from '@playwright/test';

import {
  checkInlineEditActionGeometry,
  checkInlineEditActionPress,
  checkInlineEditDisabledSavePress,
  checkInlineEditFocusReturn,
  checkInlineEditMobileWidth,
  checkInlineEditPencilFocus,
  checkInlineEditSaveOnFocusUnmount,
  checkInlineEditSaveOnOutsideUnmount,
  checkInlineEditSelectionOutside,
  checkInlineEditTabAfterDescription,
  checkInlineEditTabAfterSave,
  checkInlineEditWhitespaceName,
  getPlaygroundScenarioPath,
} from '../utils';

const scenario = 'inline-edit-area';
const defaultScenarioId = `${scenario}/default`;
test.describe('InlineEditArea playground', () => {
  test('opens by keyboard, saves and restores focus', async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (error) => errors.push(error.message));
    await page.goto(getPlaygroundScenarioPath(defaultScenarioId));
    const trigger = page.getByRole('button', { name: 'Редактировать', exact: true });
    await trigger.focus();
    await trigger.press('Space');
    const field = page.getByRole('textbox', { name: 'Название' });
    await expect(field).toBeFocused();
    expect(await field.evaluate((element) => (element as HTMLInputElement).selectionStart)).toBe(
      'Editable text'.length,
    );
    await field.fill('Saved value');
    await field.press('Control+Enter');
    await expect(trigger).toBeFocused();
    await expect(page.getByText('Saved value', { exact: true })).toBeVisible();
    expect(errors).toEqual([]);
  });

  test('cancels from the keyboard and by clicking outside', async ({ page }) => {
    await page.goto(getPlaygroundScenarioPath(defaultScenarioId));
    const trigger = page.getByRole('button', { name: 'Редактировать', exact: true });
    await trigger.click();
    const field = page.getByRole('textbox');
    await field.fill('Discard');
    const border = page.locator('[data-role="input-border"]');
    await expect(border).toHaveCSS('border-top-width', '2px');
    const save = page.getByRole('button', { name: 'Сохранить' });
    const cancel = page.getByRole('button', { name: 'Отменить' });
    await field.press('Tab');
    await expect(save).toBeFocused();
    await expect(save).toHaveCSS('outline-style', 'solid');
    await expect(border).toHaveCSS('border-top-width', '2px');
    await page.keyboard.press('Tab');
    await expect(cancel).toBeFocused();
    await expect(cancel).toHaveCSS('outline-style', 'solid');
    await expect(border).toHaveCSS('border-top-width', '2px');
    await page.keyboard.press('Shift+Tab');
    await expect(save).toBeFocused();
    await page.keyboard.press('Shift+Tab');
    await expect(field).toBeFocused();
    await expect(field).toHaveValue('Discard');
    await page.keyboard.press('Escape');
    await expect(trigger).toBeFocused();
    await trigger.click();
    await field.fill('Discard again');
    await page.getByRole('heading', { name: 'Internal E2E Playground', exact: true }).click();
    await expect(trigger).toBeVisible();
    await trigger.click();
    await expect(field).toHaveValue('Editable text');
  });

  test('uses real action buttons without submitting the draft on cancel', async ({ page }) => {
    await page.goto(getPlaygroundScenarioPath(defaultScenarioId));
    const trigger = page.getByRole('button', { name: 'Редактировать', exact: true });
    await trigger.click();
    await page.getByRole('textbox').fill('Discard');
    await page.getByRole('button', { name: 'Отменить' }).click();
    await expect(trigger).toBeFocused();
    await trigger.click();
    await page.getByRole('textbox').fill('Saved');
    await page.getByRole('button', { name: 'Сохранить' }).click();
    await expect(page.getByText('Saved', { exact: true })).toBeVisible();
  });

  test('grows with multiline content and keeps actions at the top', async ({ page }) => {
    await page.goto(getPlaygroundScenarioPath('inline-edit-area/default'));
    await page.getByRole('button', { name: 'Редактировать', exact: true }).click();
    const field = page.getByRole('textbox', { name: 'Название' });
    const before = await field.boundingBox();
    await field.fill('First');
    await field.press('Enter');
    await field.type('Second');
    await expect(field).toHaveValue('First\nSecond');
    await field.fill(Array.from({ length: 8 }, (_, index) => `Line ${index}`).join('\n'));
    await expect.poll(async () => (await field.boundingBox())!.height).toBeGreaterThan(before!.height);
    const fieldBox = (await field.boundingBox())!;
    const buttonBox = (await page.getByRole('button', { name: 'Сохранить' }).boundingBox())!;
    expect(buttonBox.y).toBe(fieldBox.y);
    await field.press('Meta+Enter');
    await expect(page.getByRole('textbox')).toHaveCount(0);
    await expect(page.getByTestId('inline-edit-area')).toContainText('Line 7');
  });
});

test.describe('InlineEditArea shared behavior', () => {
  test('keeps the edit button named after saving whitespace', ({ page }) =>
    checkInlineEditWhitespaceName(page, scenario, '\n'));

  test('keeps the field focused when pressing disabled Save', ({ page }) =>
    checkInlineEditDisabledSavePress(page, scenario));

  test('focuses only the pencil button and opens the editor by clicking the text', ({ page }) =>
    checkInlineEditPencilFocus(page, scenario));

  test('keeps action buttons square with centered icons in a narrow editor', ({ page }) =>
    checkInlineEditActionGeometry(page, scenario));

  test('keeps focus in the field until the action button is released', ({ page }) =>
    checkInlineEditActionPress(page, scenario));

  test('continues tab navigation near the editor after saving with the mouse', ({ page }) =>
    checkInlineEditTabAfterSave(page, scenario));

  for (const [mode, committedValue] of [
    ['cancel', 'Initial'],
    ['save', 'Draft after focus return'],
  ] as const) {
    test(`keeps the draft when focus returns before leaving in ${mode} mode`, ({ page }) =>
      checkInlineEditFocusReturn(page, scenario, mode, committedValue));
  }

  for (const [mode, committedValue] of [
    ['cancel', 'Initial'],
    ['save', 'Draft for selection'],
  ] as const) {
    test(`keeps the draft when text selection ends outside in ${mode} mode`, ({ page }) =>
      checkInlineEditSelectionOutside(page, scenario, mode, committedValue));
  }

  test(`${scenario} fills the available width only in mobile editing mode`, ({ page }) =>
    checkInlineEditMobileWidth(page, scenario));

  test(`${scenario} saves once when the outside button unmounts the editor`, ({ page }) =>
    checkInlineEditSaveOnOutsideUnmount(page, scenario));

  test(`${scenario} saves when Tab leaves after a click on the description`, ({ page }) =>
    checkInlineEditTabAfterDescription(page, scenario));

  for (const fromDescription of [false, true]) {
    test(`${scenario} saves once when the next focus target unmounts it${fromDescription ? ' after a description click' : ''}`, ({
      page,
    }) => checkInlineEditSaveOnFocusUnmount(page, scenario, fromDescription));
  }
});

test.describe('InlineEditArea blur behavior', () => {
  for (const mode of ['save', 'keepOpen'] as const) {
    test(`moves focus out with Tab in ${mode} mode`, async ({ page }) => {
      await page.goto(getPlaygroundScenarioPath('inline-edit-area/blur'));
      await page.getByRole('combobox', { name: 'Действие при уходе фокуса' }).selectOption(mode);
      await page.getByRole('button', { name: 'Редактировать', exact: true }).click();
      const field = page.getByRole('textbox');
      await field.fill('Draft\nNext line');
      await field.press('Tab');
      await expect(page.getByRole('button', { name: 'Сохранить' })).toBeFocused();
      await page.keyboard.press('Tab');
      await expect(page.getByRole('button', { name: 'Отменить' })).toBeFocused();
      await expect(field).toHaveValue('Draft\nNext line');
      await page.keyboard.press('Tab');
      await expect(page.getByRole('button', { name: 'Соседнее действие' })).toBeFocused();

      if (mode === 'save') {
        await expect(page.getByTestId('blur-editor').getByText('Draft Next line', { exact: true })).toBeVisible();
      } else {
        await expect(field).toHaveValue('Draft\nNext line');
        await page.keyboard.press('Shift+Tab');
        await expect(page.getByRole('button', { name: 'Отменить' })).toBeFocused();
      }
    });
  }
});
