import { expect, test } from '@playwright/test';

import { getPlaygroundScenarioPath } from '../utils';

for (const scenario of [
  'integration/rhf',
  'integration/rhf-form-item',
  'integration/tanstack',
  'integration/tanstack-form-item',
]) {
  test(`${scenario}: submits the remaining documents and resets the file field`, async ({ page }) => {
    await page.goto(getPlaygroundScenarioPath(scenario));
    const field = page.getByLabel('Документы', { exact: true });
    const list = page.getByRole('list', { name: 'Выбранные документы' });
    const rows = list.getByRole('listitem');
    const result = page.locator('pre').filter({ hasText: '"documents"' });
    const file = (name: string) => ({ name, mimeType: 'text/plain', buffer: Buffer.from(name) });

    await field.setInputFiles([file('first.txt'), file('second.txt')]);
    await expect(rows).toHaveCount(2);
    await expect(rows).toContainText(['first.txt', 'second.txt']);

    await field.setInputFiles(file('third.txt'));
    await expect(rows).toHaveCount(3);
    await expect(rows).toContainText(['first.txt', 'second.txt', 'third.txt']);

    await list.getByRole('button', { name: 'Удалить first.txt' }).click();
    await expect(rows).toHaveCount(2);
    await expect(rows).toContainText(['second.txt', 'third.txt']);

    await page.getByLabel('Имя', { exact: true }).fill('Иван');
    await page.getByLabel('Пароль', { exact: true }).fill('password1');
    await page.getByLabel('Повторите пароль', { exact: true }).fill('password1');
    await page.getByLabel('Электронная почта', { exact: true }).fill('ivan@example.com');
    await page.getByRole('checkbox', { name: 'Я принимаю условия использования' }).check();
    await page.getByRole('button', { name: 'Отправить' }).click();

    const documents = await page
      .locator('form')
      .evaluate((form: HTMLFormElement) =>
        new FormData(form)
          .getAll('documents')
          .map((entry) => (entry instanceof File ? { name: entry.name, size: entry.size } : entry)),
      );
    expect(documents).toEqual([
      { name: 'second.txt', size: 10 },
      { name: 'third.txt', size: 9 },
    ]);
    await expect(result).toBeVisible();
    expect(JSON.parse(await result.innerText()).documents).toEqual(documents);

    await page.getByRole('button', { name: 'Сбросить' }).click();
    await expect(list).toHaveCount(0);
    await expect(field).toHaveValue('');
    await expect(result).toHaveCount(0);
  });
}
