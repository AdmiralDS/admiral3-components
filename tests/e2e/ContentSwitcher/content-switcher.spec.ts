import { expect, test } from '@playwright/test';
import type { Locator } from '@playwright/test';

import { getPlaygroundScenarioPath, getTabKey } from '../utils';

const readLayout = (group: Locator) =>
  group.evaluate((element) => {
    const buttons = Array.from(element.querySelectorAll<HTMLButtonElement>('button[role="radio"]'));
    const selected = buttons.find((button) => button.getAttribute('aria-checked') === 'true');
    const indicator = getComputedStyle(element, '::before');
    const indicatorWidth = Number.parseFloat(indicator.width);
    const indicatorLeft = indicator.transform === 'none' ? 0 : new DOMMatrix(indicator.transform).m41;
    const parent = element.parentElement!;
    const parentStyle = getComputedStyle(parent);

    return {
      width: element.getBoundingClientRect().width,
      availableWidth:
        parent.clientWidth - Number.parseFloat(parentStyle.paddingLeft) - Number.parseFloat(parentStyle.paddingRight),
      itemWidths: buttons.map((button) => button.getBoundingClientRect().width),
      overflowingItems: buttons.filter((button) => button.scrollWidth > button.clientWidth).length,
      indicatorContent: indicator.content,
      indicatorTransition: indicator.transitionProperty,
      indicatorMatchesSelection: selected?.offsetWidth === indicatorWidth && selected?.offsetLeft === indicatorLeft,
    };
  });

test.describe('ContentSwitcher playground', () => {
  test('renders an accessible group with the first item selected', async ({ page }) => {
    await page.goto(getPlaygroundScenarioPath('content-switcher/default'));

    const group = page.getByRole('radiogroup', { name: 'Вид данных' });
    await expect(group.getByRole('radio')).toHaveCount(3);
    await expect(group.getByRole('radio', { checked: true })).toHaveText('Список');
  });

  test('enters on the selected item and leaves the group at the next Tab stop', async ({ page, browserName }) => {
    await page.goto(getPlaygroundScenarioPath('content-switcher/keyboard-navigation'));

    const group = page.getByRole('radiogroup', { name: 'Вид данных' });
    const selected = group.getByRole('radio', { name: 'Сетка', exact: true });
    const before = page.getByRole('textbox', { name: 'До переключателя' });
    const after = page.getByRole('textbox', { name: 'После переключателя' });

    await expect(group.locator('[tabindex="0"]')).toHaveCount(1);
    await before.focus();
    await page.keyboard.press(getTabKey(browserName));
    await expect(selected).toBeFocused();
    await expect(selected).toHaveCSS('outline-width', '2px');
    await page.keyboard.press(getTabKey(browserName));
    await expect(after).toBeFocused();

    await page.keyboard.press(getTabKey(browserName, true));
    await expect(selected).toBeFocused();
    await page.keyboard.press('ArrowRight');
    await expect(group.getByRole('radio', { name: 'Карточки' })).toBeFocused();
    await page.keyboard.press(getTabKey(browserName));
    await expect(after).toBeFocused();

    await page.keyboard.press(getTabKey(browserName, true));
    await expect(selected).toBeFocused();
  });

  test('moves focus cyclically and selects an item with Enter or Space', async ({ page }) => {
    await page.goto(getPlaygroundScenarioPath('content-switcher/keyboard-navigation'));

    const group = page.getByRole('radiogroup', { name: 'Вид данных' });
    const list = group.getByRole('radio', { name: 'Список' });
    const grid = group.getByRole('radio', { name: 'Сетка' });
    const cards = group.getByRole('radio', { name: 'Карточки' });
    const checked = group.getByRole('radio', { checked: true });

    await expect(group.getByRole('radio', { name: 'Таблица' })).toBeDisabled();
    await grid.focus();
    await page.keyboard.press('ArrowRight');
    await expect(cards).toBeFocused();
    await page.keyboard.press('ArrowRight');
    await expect(list).toBeFocused();
    await page.keyboard.press('ArrowLeft');
    await expect(cards).toBeFocused();

    await page.keyboard.press('Home');
    await expect(list).toBeFocused();
    await page.keyboard.press('End');
    await expect(cards).toBeFocused();
    await expect(checked).toHaveText('Сетка');

    await page.keyboard.press('Enter');
    await expect(checked).toHaveText('Карточки');
    await page.keyboard.press('Home');
    await page.keyboard.press('Space');
    await expect(checked).toHaveText('Список');
  });

  test('shows an icon-only item tooltip and allows selecting the wrapped item', async ({ page }) => {
    await page.goto(getPlaygroundScenarioPath('content-switcher/tooltip'));

    const group = page.getByRole('radiogroup', { name: 'Вид данных' });
    const list = group.getByRole('radio', { name: 'Список' });
    const grid = group.getByRole('radio', { name: 'Сетка' });
    const tooltip = page.getByRole('tooltip');

    await list.focus();
    await expect(tooltip).toHaveText('Показать данные списком');
    await page.keyboard.press('ArrowRight');
    await expect(grid).toBeFocused();
    await expect(tooltip).toHaveText('Показать данные сеткой');
    await expect(grid).toHaveAccessibleDescription('Показать данные сеткой');
    await page.keyboard.press('Space');
    await expect(grid).toHaveAttribute('aria-checked', 'true');
  });

  test('distributes adaptive width and aligns the indicator after a resize', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto(getPlaygroundScenarioPath('content-switcher/adaptive'));

    const group = page.getByRole('radiogroup', { name: 'Вид данных' });
    const review = group.getByRole('radio', { name: 'На согласовании' });
    await review.click();
    await expect(review).toHaveAttribute('aria-checked', 'true');
    await page.evaluate(() => document.fonts.ready);
    await expect.poll(async () => (await readLayout(group)).indicatorMatchesSelection).toBe(true);

    const wide = await readLayout(group);
    expect(wide.width).toBeCloseTo(wide.availableWidth, 1);
    expect(Math.max(...wide.itemWidths) - Math.min(...wide.itemWidths)).toBeLessThan(1);

    await group.evaluate((element) => {
      element.parentElement!.style.maxInlineSize = '384px';
    });
    await expect.poll(async () => (await readLayout(group)).width).toBe(320);
    await expect.poll(async () => (await readLayout(group)).indicatorMatchesSelection).toBe(true);

    const narrow = await readLayout(group);
    expect(narrow.width).toBeCloseTo(narrow.availableWidth, 1);
    expect(narrow.itemWidths[1]).toBeGreaterThan(narrow.itemWidths[0]);
    expect(narrow.itemWidths[0]).toBeCloseTo(narrow.itemWidths[2], 1);
    expect(narrow.overflowingItems).toBe(0);
  });

  test('animates the indicator position and width when selection changes', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await page.goto(getPlaygroundScenarioPath('content-switcher/default'));

    const group = page.getByRole('radiogroup', { name: 'Вид данных' });
    await expect(group.getByRole('radio', { checked: true })).toHaveText('Список');
    await page.evaluate(() => document.fonts.ready);
    await expect.poll(async () => (await readLayout(group)).indicatorMatchesSelection).toBe(true);
    await group.evaluate((element) => {
      element.style.setProperty('--admiral-animation-motion-duration-short-3', '600ms');
    });

    await group.getByRole('radio', { name: 'Таблица' }).click();

    await expect(group.getByRole('radio', { checked: true })).toHaveText('Таблица');
    expect((await readLayout(group)).indicatorTransition).toBe('transform, width');
    await expect
      .poll(() =>
        group.evaluate((element) =>
          element
            .getAnimations({ subtree: true })
            .some((animation) => animation instanceof CSSTransition && animation.transitionProperty === 'transform'),
        ),
      )
      .toBe(true);
    await expect.poll(async () => (await readLayout(group)).indicatorMatchesSelection).toBe(true);
  });

  test('waits for fonts before positioning the indicator on the latest selection', async ({ page }) => {
    let releaseFont!: () => void;
    const fontGate = new Promise<void>((resolve) => {
      releaseFont = resolve;
    });
    await page.route('**/*VTBGroupUI-Regular*', async (route) => {
      await fontGate;
      await route.continue();
    });

    const group = page.getByRole('radiogroup', { name: 'Вид данных' });
    try {
      await page.goto(getPlaygroundScenarioPath('content-switcher/default'), { waitUntil: 'domcontentloaded' });
      await expect(group.getByRole('radio', { checked: true })).toHaveText('Список');
      await expect.poll(() => page.evaluate(() => document.fonts.status)).toBe('loading');
      expect((await readLayout(group)).indicatorContent).toMatch(/^(none|normal)$/);

      await group.getByRole('radio', { name: 'Сетка' }).click();
      await expect(group.getByRole('radio', { checked: true })).toHaveText('Сетка');
      expect((await readLayout(group)).indicatorContent).toMatch(/^(none|normal)$/);
    } finally {
      releaseFont();
    }

    await page.evaluate(() => document.fonts.ready);
    await expect.poll(async () => (await readLayout(group)).indicatorMatchesSelection).toBe(true);
    await expect(group.getByRole('radio', { checked: true })).toHaveText('Сетка');
  });
});
