import { expect, test } from '@playwright/test';

import { getPlaygroundScenarioPath, getTabKey, resolveCssColorToken } from '../utils';

test.describe('StaticNotification playground', () => {
  test('renders the playground title, content and info icon without a fill or a close button', async ({ page }) => {
    await page.goto(getPlaygroundScenarioPath('static-notification/default'));

    const notification = page.getByTestId('static-notification');
    await expect(notification.getByText('Заголовок оповещения')).toBeVisible();
    await expect(notification.getByText('Тут находится текст короткого оповещения')).toBeVisible();
    await expect(notification.getByRole('button')).toHaveCount(0);
    await expect(notification).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)');
    await expect(notification).toHaveCSS(
      'border-top-color',
      await resolveCssColorToken(page, '--admiral-color-primary-stroke-1-rest'),
    );
    await expect(notification.locator('svg')).toHaveCSS(
      'color',
      await resolveCssColorToken(page, '--admiral-color-primary-text-1-rest'),
    );
  });

  test('resolves status colors for the border, background and icon when the theme changes', async ({ page }) => {
    await page.goto(getPlaygroundScenarioPath('static-notification/statuses'));

    const notifications = page.getByTestId('static-notification');
    const cases = [
      ['Документ на проверке', 'primary'],
      ['Документ подписан', 'success'],
      ['Не удалось отправить документ', 'error'],
      ['Срок подписи истекает', 'warning'],
    ];
    await expect(notifications).toHaveCount(cases.length);

    for (const theme of ['light', 'dark']) {
      await page.locator('#playground-theme').selectOption(theme);
      await expect(page.locator('body')).toHaveAttribute('data-admiral-theme', theme);

      for (const [title, color] of cases) {
        const notification = notifications.filter({ hasText: title });
        const token = (suffix: string) => resolveCssColorToken(page, `--admiral-color-${color}-${suffix}-rest`);
        await expect(notification).toHaveCSS('border-top-color', await token('stroke-1'));
        await expect(notification).toHaveCSS('background-color', await token('base-3'));
        await expect(notification.locator('svg')).toHaveCSS('color', await token('text-1'));
      }
    }
  });

  test('moves focus from the custom action to the close button and closes on Enter', async ({ page, browserName }) => {
    await page.goto(getPlaygroundScenarioPath('static-notification/with-close-icon'));

    const notification = page.getByTestId('static-notification');
    await expect(notification.getByText('Изменения сохранены')).toBeVisible();
    await expect(notification.getByText('Новая версия документа доступна в истории.')).toBeVisible();

    const action = notification.getByRole('button', { name: 'Открыть историю' });
    const close = notification.getByRole('button', { name: 'Закрыть уведомление' });
    await action.focus();
    await page.keyboard.press(getTabKey(browserName));
    await expect(close).toBeFocused();
    await expect(close).toHaveCSS('outline-style', 'solid');
    await page.keyboard.press('Enter');
    await expect(notification).toHaveCount(0);
    await expect(page.getByRole('status')).toHaveText('Уведомление закрыто');
  });
});
