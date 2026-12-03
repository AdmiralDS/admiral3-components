import { expect, type Locator, type Page } from '@playwright/test';

import { TIMEOUTS } from './constants';

/** Возвращает сочетание для перехода между всеми фокусируемыми элементами. */
export const getTabKey = (browserName: 'chromium' | 'firefox' | 'webkit', reverse = false) => {
  const alt = browserName === 'webkit' && process.platform === 'darwin';
  return `${alt ? 'Alt+' : ''}${reverse ? 'Shift+' : ''}Tab`;
};

/** Возвращает путь к internal playground сценарию для e2e. */
export const getPlaygroundScenarioPath = (scenarioId: string) => {
  return `/?scenario=${encodeURIComponent(scenarioId)}`;
};

/** Возвращает browser-computed color из CSS custom property текущей playground theme. */
export const resolveCssColorToken = (page: Page, tokenName: string) => {
  return page.evaluate((name) => {
    const themeRoot = document.querySelector<HTMLElement>('[data-admiral-theme]') ?? document.body;
    const probe = document.createElement('div');

    probe.style.setProperty('color', `var(${name})`);
    probe.style.setProperty('position', 'absolute');
    probe.style.setProperty('visibility', 'hidden');

    themeRoot.appendChild(probe);

    const value = getComputedStyle(probe).color;
    probe.remove();

    return value;
  }, tokenName);
};

/**
 * Делает click по элементу и добавляет короткую паузу
 * для сценариев, где после клика нужен небольшой запас на анимацию или UI-обновление.
 */
export async function clickAndWait(el: Locator, page: Page, timeout?: number) {
  await el.click();
  await page.waitForTimeout(timeout || TIMEOUTS.WAIT_DEFAULT);
}

type InlineEditScenario = 'inline-edit' | 'inline-edit-area';

/** Проверяет границы фокусной рамки карандаша и открытие по тексту. */
export async function checkInlineEditPencilFocus(page: Page, scenario: InlineEditScenario) {
  await page.goto(getPlaygroundScenarioPath(`${scenario}/default`));
  const trigger = page.getByRole('button', { name: 'Редактировать', exact: true });
  const icon = trigger.locator('svg');
  const previewText = page.getByText('Editable text', { exact: true });

  await expect(previewText).toBeVisible();
  await expect(trigger).toHaveText('');

  await trigger.focus();
  await page.keyboard.press('Shift+Tab');
  await page.keyboard.press('Tab');
  await expect(trigger).toBeFocused();
  await expect(trigger).toHaveCSS('outline-style', 'solid');
  await expect(trigger).toHaveCSS('outline-width', '2px');
  await expect(trigger).toHaveCSS('outline-offset', '2px');
  await expect(icon).toHaveCSS('outline-style', 'none');
  await expect(previewText).toHaveCSS('outline-style', 'none');

  await page.keyboard.press('Enter');
  const field = page.getByRole('textbox', { name: 'Название' });
  await expect(field).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(trigger).toBeFocused();
  await expect(trigger).toHaveCSS('outline-style', 'solid');

  await previewText.click();
  await expect(field).toBeFocused();
}

/** Проверяет размеры кнопок и положение иконок в узком редакторе. */
export async function checkInlineEditActionGeometry(page: Page, scenario: InlineEditScenario) {
  await page.setViewportSize({ width: 800, height: 600 });
  await page.goto(getPlaygroundScenarioPath(`${scenario}/default`));
  await page.getByRole('button', { name: 'Редактировать', exact: true }).click();

  for (const name of ['Сохранить', 'Отменить']) {
    const button = page.getByRole('button', { name });
    await expect(button).toBeVisible();
    const buttonBox = (await button.boundingBox())!;
    const iconBox = (await button.locator('svg').boundingBox())!;

    expect(buttonBox.width).toBeCloseTo(buttonBox.height, 1);
    expect(iconBox.x + iconBox.width / 2).toBeCloseTo(buttonBox.x + buttonBox.width / 2, 1);
    expect(iconBox.y + iconBox.height / 2).toBeCloseTo(buttonBox.y + buttonBox.height / 2, 1);
  }
}

/** Проверяет фокус поля между нажатием и отпусканием кнопок. */
export async function checkInlineEditActionPress(page: Page, scenario: InlineEditScenario) {
  await page.goto(getPlaygroundScenarioPath(`${scenario}/default`));
  const initialValue = 'Editable text';
  const suffix = '111111111111';
  const draft = initialValue + suffix;
  const field = page.getByRole('textbox');

  for (const [name, expectedValue] of [
    ['Отменить', initialValue],
    ['Сохранить', draft],
  ]) {
    await page.getByRole('button', { name: 'Редактировать', exact: true }).click();
    await field.pressSequentially(suffix);
    await page.getByRole('button', { name }).hover();

    await page.mouse.down();
    await expect(field).toBeFocused({ timeout: 1000 });
    await expect(field).toHaveValue(draft);
    await page.mouse.up();

    await expect(page.getByText(expectedValue, { exact: true })).toBeVisible();
  }
}

/** Проверяет Tab после сохранения мышью и возврат фокуса после Enter на Save. */
export async function checkInlineEditTabAfterSave(page: Page, scenario: InlineEditScenario) {
  await page.goto(getPlaygroundScenarioPath(`${scenario}/blur`));
  const field = page.getByRole('textbox');
  const save = page.getByRole('button', { name: 'Сохранить' });
  const pencil = page.getByRole('button', { name: 'Редактировать', exact: true });

  await page.getByRole('button', { name: 'Редактировать', exact: true }).click();
  await field.fill('Saved with mouse');
  await save.click();
  await expect(page.getByTestId('blur-editor').getByText('Saved with mouse', { exact: true })).toBeVisible();
  await expect(pencil).not.toBeFocused();
  await expect(pencil).toHaveCSS('outline-style', 'none');

  await page.keyboard.press('Tab');
  await expect(pencil).toBeFocused();
  await expect(pencil).toHaveCSS('outline-style', 'solid');
  await page.keyboard.press('Tab');
  await expect(page.getByRole('button', { name: 'Соседнее действие' })).toBeFocused();

  await page.keyboard.press('Shift+Tab');
  await page.keyboard.press('Enter');
  await field.fill('Saved with keyboard');
  await page.keyboard.press('Tab');
  await expect(save).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.getByTestId('blur-editor').getByText('Saved with keyboard', { exact: true })).toBeVisible();
  await expect(pencil).toBeFocused();
  await expect(pencil).toHaveCSS('outline-style', 'solid');
}

/** Проверяет сохранение черновика при возврате фокуса до выхода. */
export async function checkInlineEditFocusReturn(
  page: Page,
  scenario: InlineEditScenario,
  mode: 'cancel' | 'save',
  committedValue: string,
) {
  await page.goto(getPlaygroundScenarioPath(`${scenario}/blur`));
  await page.getByRole('combobox', { name: 'Действие при уходе фокуса' }).selectOption(mode);
  await page.getByRole('button', { name: 'Редактировать', exact: true }).click();
  const field = page.getByRole('textbox');
  const outside = page.getByRole('button', { name: 'Соседнее действие' });
  const savedValues = page.getByRole('status', { name: 'Сохранённые значения' });
  await field.fill('Draft after focus return');
  await outside.evaluate(
    (button, control) => {
      button.addEventListener('focus', () => (control as HTMLElement).focus());
    },
    await field.elementHandle(),
  );

  await page.keyboard.press('Tab');
  await expect(page.getByRole('button', { name: 'Сохранить' })).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(page.getByRole('button', { name: 'Отменить' })).toBeFocused();
  await page.keyboard.press('Tab');
  await page.evaluate(() => new Promise<void>((resolve) => setTimeout(resolve, 0)));

  await expect(field).toBeFocused();
  await expect(field).toHaveValue('Draft after focus return');
  await expect(savedValues).toBeEmpty();

  await outside.click();
  await expect(page.getByRole('status', { name: 'Количество кликов' })).toHaveText('1');
  await expect(page.getByTestId('blur-editor').getByText(committedValue, { exact: true })).toBeVisible();
  await expect(savedValues).toHaveText(mode === 'save' ? committedValue : '');
}

/** Проверяет, что выделение за границами поля не завершает редактирование. */
export async function checkInlineEditSelectionOutside(
  page: Page,
  scenario: InlineEditScenario,
  mode: 'cancel' | 'save',
  committedValue: string,
) {
  await page.goto(getPlaygroundScenarioPath(`${scenario}/blur`));
  await page.getByRole('combobox', { name: 'Действие при уходе фокуса' }).selectOption(mode);
  await page.getByRole('button', { name: 'Редактировать', exact: true }).click();
  const field = page.getByRole('textbox');
  const outside = page.getByRole('button', { name: 'Соседнее действие' });
  const savedValues = page.getByRole('status', { name: 'Сохранённые значения' });
  const clicks = page.getByRole('status', { name: 'Количество кликов' });
  await field.fill('Draft for selection');
  const fieldBox = (await field.boundingBox())!;
  const outsideBox = (await outside.boundingBox())!;

  await page.mouse.move(fieldBox.x + 20, fieldBox.y + fieldBox.height / 2);
  await page.mouse.down();
  await page.mouse.move(outsideBox.x + 10, outsideBox.y + outsideBox.height / 2, { steps: 12 });
  await page.mouse.up();
  await page.evaluate(() => new Promise<void>((resolve) => setTimeout(resolve, 0)));

  await expect(field).toBeFocused();
  await expect(field).toHaveValue('Draft for selection');
  await expect(savedValues).toBeEmpty();
  await expect(clicks).toHaveText('0');

  await outside.click();
  await expect(clicks).toHaveText('1');
  await expect(page.getByTestId('blur-editor').getByText(committedValue, { exact: true })).toBeVisible();
}

/** Проверяет ширину редактора на границе мобильного breakpoint. */
export async function checkInlineEditMobileWidth(page: Page, scenario: InlineEditScenario) {
  await page.setViewportSize({ width: 641, height: 900 });
  await page.goto(getPlaygroundScenarioPath(`${scenario}/default`));
  const root = page.getByTestId(scenario);
  const trigger = page.getByRole('button', { name: 'Редактировать', exact: true });

  await trigger.click();
  await expect(root).toHaveCSS('width', '240px');
  await page.setViewportSize({ width: 640, height: 900 });
  await expect(root).toHaveCSS('width', '240px');

  await page.setViewportSize({ width: 639, height: 900 });
  const availableWidth = await root.evaluate((element) => getComputedStyle(element.parentElement!).width);
  expect(parseFloat(availableWidth)).toBeGreaterThan(240);
  await expect(root).toHaveCSS('width', availableWidth);

  await page.getByRole('textbox').press('Escape');
  await expect(trigger).toBeVisible();
  expect((await root.boundingBox())!.width).toBeLessThan(parseFloat(availableWidth));
}

/** Проверяет однократное автосохранение при размонтировании по клику. */
export async function checkInlineEditSaveOnOutsideUnmount(page: Page, scenario: InlineEditScenario) {
  await page.goto(getPlaygroundScenarioPath(`${scenario}/blur`));
  await page.getByRole('combobox', { name: 'Действие при уходе фокуса' }).selectOption('save');
  await page.getByRole('button', { name: 'Редактировать', exact: true }).click();
  const field = page.getByRole('textbox');
  await field.fill('Latest draft');

  await page.getByRole('button', { name: 'Скрыть редактор' }).click();
  await expect(field).toHaveCount(0);
  await expect(page.getByTestId('blur-editor')).toHaveCount(0);
  await expect(page.getByRole('status', { name: 'Сохранённые значения' })).toHaveText('Latest draft');
}

/** Проверяет автосохранение при выходе по Tab после клика по пояснению. */
export async function checkInlineEditTabAfterDescription(page: Page, scenario: InlineEditScenario) {
  await page.goto(getPlaygroundScenarioPath(`${scenario}/blur`));
  await page.getByRole('combobox', { name: 'Действие при уходе фокуса' }).selectOption('save');
  await page.getByRole('button', { name: 'Редактировать', exact: true }).click();
  const field = page.getByRole('textbox');
  await field.fill('Draft from Tab');

  await page.getByText('Пояснение к полю').click();
  await expect(field).toBeVisible();
  await page.keyboard.press('Tab');
  await expect(page.getByRole('button', { name: 'Соседнее действие' })).toBeFocused();
  await expect(page.getByTestId('blur-editor').getByText('Draft from Tab', { exact: true })).toBeVisible();
  await expect(page.getByRole('status', { name: 'Сохранённые значения' })).toHaveText('Draft from Tab');
}

/** Проверяет однократное автосохранение при размонтировании по уходу фокуса. */
export async function checkInlineEditSaveOnFocusUnmount(
  page: Page,
  scenario: InlineEditScenario,
  fromDescription: boolean,
) {
  await page.goto(getPlaygroundScenarioPath(`${scenario}/blur`));
  await page.getByRole('combobox', { name: 'Действие при уходе фокуса' }).selectOption('save');
  await page.getByRole('checkbox', { name: 'Скрывать редактор при фокусе на внешнем элементе' }).check();
  await page.getByRole('button', { name: 'Редактировать', exact: true }).click();
  const field = page.getByRole('textbox', { name: 'Редактируемый текст' });
  await field.fill('Draft before navigation');

  if (fromDescription) {
    await page.getByText('Пояснение к полю').click();
    await expect(field).toBeVisible();
  } else {
    await page.keyboard.press('Tab');
    await expect(page.getByRole('button', { name: 'Сохранить' })).toBeFocused();
    await page.keyboard.press('Tab');
    await expect(page.getByRole('button', { name: 'Отменить' })).toBeFocused();
  }

  await page.keyboard.press('Tab');
  await expect(page.getByRole('button', { name: 'Соседнее действие' })).toBeFocused();
  await expect(field).toHaveCount(0);
  await expect(page.getByTestId('blur-editor')).toHaveCount(0);
  await expect(page.getByRole('status', { name: 'Сохранённые значения' })).toHaveText('Draft before navigation');
}

/** Проверяет доступное имя карандаша после сохранения пробельного текста. */
export async function checkInlineEditWhitespaceName(page: Page, scenario: InlineEditScenario, draft: string) {
  await page.goto(getPlaygroundScenarioPath(`${scenario}/blur`));
  await page.getByRole('button', { name: 'Редактировать', exact: true }).click();
  await page.getByRole('textbox').fill(draft);
  await page.getByRole('button', { name: 'Сохранить', exact: true }).click();

  const pencil = page.getByRole('button', { name: 'Редактировать', exact: true });
  await expect(pencil).toBeVisible();
  await page.keyboard.press('Tab');
  await expect(pencil).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('textbox')).toHaveValue(draft);
}

/** Проверяет сохранение фокуса и прокрутки поля при нажатии на отключённую кнопку Save. */
export async function checkInlineEditDisabledSavePress(page: Page, scenario: InlineEditScenario) {
  await page.goto(getPlaygroundScenarioPath(`${scenario}/blur`));
  await page.getByRole('checkbox', { name: 'Показывать ошибку' }).check();
  await page.getByRole('button', { name: 'Редактировать', exact: true }).click();
  const field = page.getByRole('textbox');
  const save = page.getByRole('button', { name: 'Сохранить', exact: true });
  const draft = '0123456789'.repeat(8);
  await field.fill(draft);
  await field.press('End');
  await expect(save).toBeDisabled();
  await save.hover();
  const scrollLeft = await field.evaluate((element) => element.scrollLeft);

  await page.mouse.down();
  await expect(field).toBeFocused();
  expect(await field.evaluate((element) => element.scrollLeft)).toBe(scrollLeft);
  await page.mouse.up();
  await expect(field).toBeFocused();
  await expect(field).toHaveValue(draft);
}
