import { expect, test } from '@playwright/test';
import type { Locator } from '@playwright/test';

import { getPlaygroundScenarioPath, getTabKey } from '../utils';

function formFileNames(form: Locator) {
  return form.evaluate((element: HTMLFormElement) =>
    new FormData(element)
      .getAll('documents')
      .map((file) => (file instanceof File ? file.name : ''))
      .filter(Boolean),
  );
}

test('validates preloaded documents and a custom rule on native submit', async ({ page, browserName }) => {
  await page.goto(getPlaygroundScenarioPath('file-uploader/validation'));
  const field = page.getByLabel('Документы', { exact: true });
  const submit = page.getByRole('button', { name: 'Отправить' });
  const success = page.getByText('Форма прошла проверку');

  await submit.click();
  await expect(success).toBeVisible();
  expect(await formFileNames(page.locator('form'))).toEqual([]);

  await page.getByRole('checkbox', { name: 'Требовать не менее двух документов' }).press('Space');
  await expect(success).toBeHidden();

  await submit.click();
  await expect(field).toHaveAccessibleDescription('Добавьте второй документ');
  await expect(field).toBeFocused();

  await field.setInputFiles({ name: 'extra.txt', mimeType: 'text/plain', buffer: Buffer.from('extra') });
  await expect(field).not.toHaveAttribute('aria-describedby');
  await expect(field).not.toHaveAttribute('aria-invalid', 'true');

  await submit.click();
  await expect(success).toBeVisible();
  expect(await formFileNames(page.locator('form'))).toEqual(['extra.txt']);

  await page.getByRole('button', { name: 'Удалить Заявление.pdf' }).press('Enter');
  const remainingFile = page.getByRole('listitem').filter({ hasText: 'extra.txt' });
  await expect(remainingFile.locator(':scope > *')).toBeFocused();
  await page.keyboard.press(getTabKey(browserName));
  await expect(remainingFile.getByRole('button', { name: 'Удалить extra.txt' })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(field).toBeFocused();

  await submit.click();
  await expect(success).toBeHidden();
  await expect(field).toHaveAccessibleDescription('Добавьте файл');
  await expect(field).toBeFocused();
});

test('restores controlled files in FormData when the parent keeps the list on reset', async ({ page }) => {
  await page.goto(getPlaygroundScenarioPath('file-uploader/validation'));
  const form = page.locator('form');
  const field = page.getByLabel('Документы', { exact: true });
  await field.setInputFiles({ name: 'keep.txt', mimeType: 'text/plain', buffer: Buffer.from('keep') });
  await expect(page.getByRole('listitem')).toHaveCount(2);

  await form.evaluate((element: HTMLFormElement) => element.reset());
  await expect.poll(() => formFileNames(form)).toEqual(['keep.txt']);
  await expect(page.getByRole('listitem')).toHaveCount(2);
});

test.describe('FileUploader playground', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(getPlaygroundScenarioPath('file-uploader/default'));
  });

  test('opens the native picker with the keyboard and validates the required file field', async ({ page }) => {
    const field = page.getByLabel('Документы');
    await page.getByRole('button', { name: 'Отправить' }).click();
    await expect(field).toBeFocused();
    expect(await field.evaluate((input: HTMLInputElement) => input.validity.valueMissing)).toBe(true);

    const picker = page.waitForEvent('filechooser');
    await field.press('Enter');
    await (await picker).setFiles({ name: 'report.txt', mimeType: 'text/plain', buffer: Buffer.from('report') });

    await expect(page.getByRole('listitem')).toContainText('report.txt');
    await expect(field).toBeFocused();
    expect(await field.evaluate((input: HTMLInputElement) => input.validity.valid)).toBe(true);
    expect(await formFileNames(page.locator('form'))).toEqual(['report.txt']);
  });

  test('restores FormData when the parent rejects a selection without changing files', async ({ page }) => {
    const field = page.getByLabel('Документы');
    const form = page.locator('form');
    const file = (name: string) => ({ name, mimeType: 'text/plain', buffer: Buffer.from(name) });

    await field.setInputFiles([file('first.txt'), file('second.txt')]);
    expect(await formFileNames(form)).toEqual(['first.txt', 'second.txt']);

    await field.setInputFiles(file('rejected.txt'));
    await expect(page.getByRole('status')).toHaveText('Не удалось добавить один или несколько файлов');
    expect(await formFileNames(form)).toEqual(['first.txt', 'second.txt']);

    await page.getByRole('button', { name: 'Сбросить' }).click();
    await expect(page.getByRole('status')).toBeHidden();
    await expect(field).not.toHaveAttribute('aria-describedby');
    await expect(field).not.toHaveAttribute('aria-invalid', 'true');
  });

  test('keeps the selected file when the form cancels a reset', async ({ page }) => {
    const form = page.locator('form');
    const field = page.getByLabel('Документы');
    await field.setInputFiles({ name: 'keep.txt', mimeType: 'text/plain', buffer: Buffer.from('keep') });
    await form.evaluate((element) => {
      element.addEventListener('reset', (event) => event.preventDefault(), { once: true });
    });

    await page.getByRole('button', { name: 'Сбросить' }).click();
    await page.evaluate(() => new Promise((resolve) => setTimeout(resolve, 0)));
    await expect(page.getByRole('listitem')).toContainText('keep.txt');
    expect(await formFileNames(form)).toEqual(['keep.txt']);
  });

  test('adds valid dropped files up to the limit and keeps the form in sync after removal and reset', async ({
    page,
  }) => {
    const field = page.getByLabel('Документы');
    const form = page.locator('form');
    await field.setInputFiles({ name: 'first.txt', mimeType: 'text/plain', buffer: Buffer.from('first') });

    const transfer = await page.evaluateHandle(() => {
      const transfer = new DataTransfer();
      transfer.items.add(new File(['image'], 'wrong.png', { type: 'image/png' }));
      transfer.items.add(new File(['second'], 'second.log', { type: 'text/plain; charset=utf-8' }));
      transfer.items.add(new File(['third'], 'third.txt'));
      return transfer;
    });
    await field.dispatchEvent('drop', { dataTransfer: transfer });
    await transfer.dispose();

    await expect(page.getByRole('listitem')).toHaveCount(2);
    expect(await formFileNames(form)).toEqual(['first.txt', 'second.log']);
    const message = page.getByRole('status');
    await expect(message).toHaveText('Не удалось добавить один или несколько файлов');
    await expect(field).toHaveAccessibleDescription(/Не удалось добавить один или несколько файлов/);
    await expect(field).toHaveAttribute('aria-invalid', 'true');
    const listBottom = await page.getByRole('list').evaluate((list) => list.getBoundingClientRect().bottom);
    const messageTop = await message.evaluate((element) => element.getBoundingClientRect().top);
    expect(messageTop).toBeGreaterThanOrEqual(listBottom);

    await page.getByRole('button', { name: 'Удалить first.txt' }).click();
    expect(await formFileNames(form)).toEqual(['second.log']);

    await page.getByRole('button', { name: 'Сбросить' }).click();
    await expect(page.getByRole('listitem')).toHaveCount(0);
    expect(await formFileNames(form)).toEqual([]);
  });
});

test('tabs through named file rows before removal when preview is absent', async ({ page, browserName }) => {
  await page.goto(getPlaygroundScenarioPath('file-uploader/default'));
  const field = page.getByLabel('Документы');
  const tab = getTabKey(browserName);
  await field.setInputFiles(
    ['first.txt', 'second.txt'].map((name) => ({
      name,
      mimeType: 'text/plain',
      buffer: Buffer.from(name),
    })),
  );
  await field.focus();
  await page.keyboard.press(tab);
  await expect(page.getByRole('group', { name: 'first.txt' })).toBeFocused();
  await page.keyboard.press(tab);
  await expect(page.getByRole('button', { name: 'Удалить first.txt' })).toBeFocused();
  await page.keyboard.press(tab);
  const second = page.getByRole('group', { name: 'second.txt' });
  await expect(second).toBeFocused();
  await page.keyboard.press(getTabKey(browserName, true));
  await expect(page.getByRole('button', { name: 'Удалить first.txt' })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(second).toBeFocused();
  await page.keyboard.press(tab);
  await expect(page.getByRole('button', { name: 'Удалить second.txt' })).toBeFocused();
});

for (const preview of ['enabled', 'disabled']) {
  test(`tabs to the file once before removal when preview is ${preview}`, async ({ page, browserName }) => {
    await page.goto(getPlaygroundScenarioPath('file-uploader/actions'));
    const tab = getTabKey(browserName);
    if (preview === 'disabled') await page.getByRole('checkbox', { name: 'Разрешить просмотр' }).press('Space');
    await page.getByRole('checkbox', { name: 'Разрешить скачивание' }).press('Space');
    await page.getByRole('checkbox', { name: 'Разрешить удаление' }).press('Space');

    const target =
      preview === 'enabled'
        ? page.getByRole('button', { name: /^Cyberpunk\.jpg/ })
        : page.getByRole('group', { name: 'Cyberpunk.jpg' });
    await page.keyboard.press(tab);
    await expect(target).toBeFocused();
    await page.keyboard.press(tab);
    await expect(page.getByRole('button', { name: 'Удалить Cyberpunk.jpg' })).toBeFocused();
    await page.keyboard.press(getTabKey(browserName, true));
    await expect(target).toBeFocused();
  });
}
