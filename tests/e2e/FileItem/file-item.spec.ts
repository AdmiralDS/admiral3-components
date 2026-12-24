import { expect, test } from '@playwright/test';

import { getPlaygroundScenarioPath } from '../utils';

test.describe('FileItem playground', () => {
  test('shows the full name only when it is truncated', async ({ page }) => {
    await page.clock.install();
    await page.goto(getPlaygroundScenarioPath('file-item/default'));
    await page.evaluate(() => document.fonts.ready);

    const shortName = page.getByText('Отчёт.pdf', { exact: true });
    const fullName = 'Финальный отчёт по результатам проекта за декабрь.pdf';
    const longName = page.getByText(fullName, { exact: true });
    const tooltip = page.getByRole('tooltip');

    expect(await shortName.evaluate((element) => element.scrollWidth > element.clientWidth)).toBe(false);
    await shortName.hover();
    await page.clock.runFor(2000);
    await expect(tooltip).toHaveCount(0);

    expect(await longName.evaluate((element) => element.scrollWidth > element.clientWidth)).toBe(true);
    await longName.hover();
    await page.clock.runFor(2000);
    await expect(tooltip).toHaveText(fullName);
  });

  test('previews, downloads and removes the file with the keyboard', async ({ page }) => {
    await page.goto(getPlaygroundScenarioPath('file-item/default'));
    const preview = page.getByRole('button', { name: /^Cyberpunk\.jpg/ });
    const image = page.getByRole('img', { name: 'Предпросмотр Cyberpunk.jpg' });
    const download = page.getByRole('button', { name: 'Скачать Cyberpunk.jpg' });
    const remove = page.getByRole('button', { name: 'Удалить Cyberpunk.jpg' });

    await preview.focus();
    await page.keyboard.press('Enter');
    await expect(image).toBeVisible();

    await download.focus();
    await expect(download).toBeFocused();
    const [downloaded] = await Promise.all([
      page.waitForEvent('download', { timeout: 10_000 }),
      page.keyboard.press('Space'),
    ]);
    expect(downloaded.url()).toBe(await image.evaluate((element: HTMLImageElement) => element.src));
    expect(await downloaded.failure()).toBeNull();

    await remove.focus();
    await expect(remove).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(preview).toHaveCount(0);
    await expect(image).toHaveCount(0);
  });
});
