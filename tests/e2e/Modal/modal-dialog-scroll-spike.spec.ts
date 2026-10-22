import { expect, test } from '@playwright/test';

import { getPlaygroundScenarioPath } from '../utils';

const scenarioId = 'modal/dialog-scroll-spike';

test.describe('Native dialog scroll lock spike', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(getPlaygroundScenarioPath(scenarioId));
    await expect(page.getByTestId('scroll-parent-opener')).toBeVisible();
    await page.evaluate(() => window.scrollTo(0, 400));
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(400);
  });

  test('showModal does not prevent programmatic document scrolling', async ({ page }) => {
    await page.getByTestId('scroll-parent-opener').click();
    await page.evaluate(() => window.scrollBy(0, 200));

    await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(600);
  });

  test('showModal alone does not prevent wheel scrolling over the backdrop', async ({ page }) => {
    await page.getByTestId('scroll-parent-opener').click();
    await page.mouse.move(5, 5);
    await page.mouse.wheel(0, 500);

    await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(400);
  });

  test('managed lock prevents wheel scrolling while preserving dialog content scrolling', async ({ page }) => {
    await page.getByTestId('scroll-managed-lock').check();
    await page.getByTestId('scroll-parent-opener').click();
    await expect(page.locator('html')).toHaveCSS('overflow', 'hidden');

    await page.mouse.move(5, 5);
    await page.mouse.wheel(0, 500);
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(400);

    const content = page.getByTestId('scroll-dialog-content');
    await content.hover();
    await page.mouse.wheel(0, 500);
    await expect.poll(() => content.evaluate((element) => element.scrollTop)).toBeGreaterThan(0);
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(400);
  });

  test('keeps the lock until the last nested dialog closes', async ({ page }) => {
    await page.getByTestId('scroll-managed-lock').check();
    await page.getByTestId('scroll-parent-opener').click();
    await page.getByTestId('scroll-open-child').click();
    await page.getByTestId('scroll-close-child').click();

    await expect(page.locator('html')).toHaveCSS('overflow', 'hidden');
    await page.getByTestId('scroll-close-parent').click();
    await expect(page.locator('html')).not.toHaveCSS('overflow', 'hidden');
  });

  test('restores pre-existing inline styles after unlock', async ({ page }) => {
    await page.evaluate(() => {
      document.documentElement.style.paddingRight = '7px';
    });
    await page.getByTestId('scroll-managed-lock').check();
    await page.getByTestId('scroll-parent-opener').click();
    await page.getByTestId('scroll-close-parent').click();

    await expect(page.locator('html')).toHaveCSS('padding-right', '7px');
    expect(await page.locator('html').evaluate((element) => element.style.overflow)).toBe('');
    expect(await page.locator('html').evaluate((element) => element.style.paddingRight)).toBe('7px');
  });

  test('CSS scroll lock is not a boundary for programmatic scrolling', async ({ page }) => {
    await page.getByTestId('scroll-managed-lock').check();
    await page.getByTestId('scroll-parent-opener').click();
    await page.evaluate(() => window.scrollBy(0, 200));

    await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(600);
  });
});
