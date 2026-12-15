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

const scenario = 'inline-edit';
const defaultScenarioId = `${scenario}/default`;
test.describe('InlineEdit playground', () => {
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
    await field.press('Enter');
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
});

test.describe('InlineEdit shared behavior', () => {
  test('keeps the edit button named after saving whitespace', ({ page }) =>
    checkInlineEditWhitespaceName(page, scenario, ' '));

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

test.describe('InlineEdit blur behavior', () => {
  test('saves once when pointer focus unmounts the editor before the click', async ({ page }) => {
    await page.goto(getPlaygroundScenarioPath('inline-edit/blur'));
    await page.getByRole('combobox', { name: 'Действие при уходе фокуса' }).selectOption('save');
    await page.getByRole('checkbox', { name: 'Скрывать редактор при фокусе на внешнем элементе' }).check();
    await page.getByRole('button', { name: 'Редактировать', exact: true }).click();
    const field = page.getByRole('textbox', { name: 'Редактируемый текст' });
    await field.fill('Draft before click');
    const outside = page.getByRole('textbox', { name: 'Поле вне редактора' });
    await outside.hover();

    await page.mouse.down();
    await expect(outside).toBeFocused();
    await expect(field).toHaveCount(0);
    await expect(page.getByRole('status', { name: 'Сохранённые значения' })).toHaveText('Draft before click');
    await page.mouse.up();
    await expect(page.getByRole('status', { name: 'Сохранённые значения' })).toHaveText('Draft before click');
  });

  for (const [mode, committedValue] of [
    ['cancel', 'Initial'],
    ['save', 'Draft'],
  ] as const) {
    test(`outside button receives the click before editor closes in ${mode} mode`, async ({ page }) => {
      await page.goto(getPlaygroundScenarioPath('inline-edit/blur'));
      await page.getByRole('combobox', { name: 'Действие при уходе фокуса' }).selectOption(mode);
      await page.getByRole('button', { name: 'Редактировать', exact: true }).click();
      const field = page.getByRole('textbox');
      await field.fill('Draft');
      const outside = page.getByRole('button', { name: 'Соседнее действие' });
      await outside.hover();
      await page.mouse.down();
      await expect(field).toBeVisible();
      await page.mouse.up();
      await expect(page.getByRole('status', { name: 'Количество кликов' })).toHaveText('1');
      await expect(page.getByTestId('blur-editor').getByText(committedValue, { exact: true })).toBeVisible();
      await expect(outside).toBeFocused();
    });
  }

  for (const policy of ['keepOpen', 'cancel'] as const) {
    test(`applies ${policy} after an invalid outside save attempt`, async ({ page }) => {
      await page.goto(getPlaygroundScenarioPath('inline-edit/blur'));
      await page.getByRole('combobox', { name: 'Действие при уходе фокуса' }).selectOption('save');
      await page.getByRole('combobox', { name: 'Действие при ошибке' }).selectOption(policy);
      await page.getByRole('button', { name: 'Редактировать', exact: true }).click();
      const field = page.getByRole('textbox');
      await field.fill('');
      const outside = page.getByRole('button', { name: 'Соседнее действие' });
      await outside.click();
      await expect(page.getByRole('status', { name: 'Количество кликов' })).toHaveText('1');
      await expect(outside).toBeFocused();

      if (policy === 'cancel') {
        await expect(page.getByRole('button', { name: 'Редактировать', exact: true })).toBeVisible();
      } else {
        await expect(field).toHaveValue('');
        await expect(field).toBeVisible();
        await field.press('Escape');
        await expect(page.getByRole('button', { name: 'Редактировать', exact: true })).toBeFocused();
      }
    });
  }

  test('saves the corrected draft on Tab after resuming editing', async ({ page }) => {
    await page.goto(getPlaygroundScenarioPath('inline-edit/blur'));
    await page.getByRole('combobox', { name: 'Действие при уходе фокуса' }).selectOption('save');
    await page.getByRole('button', { name: 'Редактировать', exact: true }).click();
    const field = page.getByRole('textbox');
    const outside = page.getByRole('button', { name: 'Соседнее действие' });
    await field.fill('');
    await outside.click();
    await expect(outside).toBeFocused();

    await field.click();
    await field.fill('Corrected draft');
    await field.press('Tab');
    await page.keyboard.press('Tab');
    await page.keyboard.press('Tab');
    await expect(outside).toBeFocused();
    await expect(page.getByRole('status', { name: 'Сохранённые значения' })).toHaveText('Corrected draft');
  });
});
