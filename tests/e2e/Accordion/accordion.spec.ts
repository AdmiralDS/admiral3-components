import { expect, test } from '@playwright/test';

import { getPlaygroundScenarioPath, getTabKey } from '../utils';

const defaultScenarioId = 'accordion/default';
const statesScenarioId = 'accordion/states';

test.describe('Accordion playground', () => {
  test('toggles a section with Enter and Space without closing its sibling', async ({ page }) => {
    await page.goto(getPlaygroundScenarioPath(statesScenarioId));

    const component = page.getByTestId('accordion');
    const trigger = component.getByRole('button', { name: 'Оплата' });
    const shipping = component.getByRole('button', { name: 'Доставка' });

    await expect(component).toBeVisible();
    await expect(component.getByRole('button', { name: 'Архив заказов' })).toBeDisabled();
    await trigger.focus();
    await expect(trigger).toHaveCSS('outline-style', 'solid');
    await trigger.press('Enter');
    await expect(trigger).toHaveAttribute('aria-expanded', 'true');
    await expect(component.getByRole('group', { name: 'Оплата' })).toBeVisible();
    await expect(shipping).toHaveAttribute('aria-expanded', 'true');
    await trigger.press('Space');
    await expect(trigger).toHaveAttribute('aria-expanded', 'false');
    await expect(trigger).toBeFocused();
    await expect(component.getByRole('group', { name: 'Оплата' })).toHaveCount(0);
    await expect(shipping).toHaveAttribute('aria-expanded', 'true');
  });

  test('tabs through open panel controls and skips them when the panel closes', async ({ page, browserName }) => {
    await page.goto(getPlaygroundScenarioPath(defaultScenarioId));

    const component = page.getByTestId('accordion');
    const payment = component.getByRole('button', { name: 'Оплата' });
    const shipping = component.getByRole('button', { name: 'Доставка' });
    const notifications = component.getByRole('group', { name: 'Уведомления о доставке' });
    const sms = notifications.getByRole('checkbox', { name: 'СМС' });
    const email = notifications.getByRole('checkbox', { name: 'Электронная почта' });
    const postalCode = component.getByRole('textbox', { name: 'Почтовый индекс' });
    const clear = component.getByRole('button', { name: 'Очистить' });
    const returns = component.getByRole('button', { name: 'Возврат' });
    const tab = getTabKey(browserName);
    const shiftTab = getTabKey(browserName, true);

    await payment.focus();
    await page.keyboard.press(tab);
    await expect(shipping).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(notifications).toBeVisible();
    await page.keyboard.press(tab);
    await expect(sms).toBeFocused();
    await page.keyboard.press('Space');
    await expect(sms).toBeChecked();
    await page.keyboard.press(tab);
    await expect(email).toBeFocused();
    await page.keyboard.press(tab);
    await expect(postalCode).toBeFocused();
    await expect(postalCode).toHaveAttribute('autocomplete', 'postal-code');
    await postalCode.fill('101000');
    await page.keyboard.press(tab);
    await expect(clear).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(postalCode).toHaveValue('');
    await page.keyboard.press(tab);
    await expect(returns).toBeFocused();
    await page.keyboard.press(shiftTab);
    await expect(clear).toBeFocused();
    await page.keyboard.press(shiftTab);
    await expect(postalCode).toBeFocused();
    await page.keyboard.press(shiftTab);
    await expect(email).toBeFocused();
    await page.keyboard.press(shiftTab);
    await expect(sms).toBeFocused();
    await page.keyboard.press(shiftTab);
    await expect(shipping).toBeFocused();

    await page.keyboard.press('Space');
    await expect(shipping).toHaveAttribute('aria-expanded', 'false');
    await page.keyboard.press(tab);
    await expect(returns).toBeFocused();
    await page.keyboard.press(shiftTab);
    await expect(shipping).toBeFocused();
  });

  test('focuses available headers with the arrow, Home and End keys', async ({ page }) => {
    await page.goto(getPlaygroundScenarioPath(statesScenarioId));

    const component = page.getByTestId('accordion');
    const payment = component.getByRole('button', { name: 'Оплата' });
    const shipping = component.getByRole('button', { name: 'Доставка' });
    const returns = component.getByRole('button', { name: 'Возврат' });
    const postalCode = component.getByRole('textbox', { name: 'Почтовый индекс' });

    await payment.focus();
    await page.keyboard.press('ArrowDown');
    await expect(shipping).toBeFocused();
    await page.keyboard.press('ArrowDown');
    await expect(returns).toBeFocused();
    await page.keyboard.press('ArrowDown');
    await expect(returns).toBeFocused();
    await page.keyboard.press('Home');
    await expect(payment).toBeFocused();
    await page.keyboard.press('ArrowUp');
    await expect(payment).toBeFocused();
    await page.keyboard.press('End');
    await expect(returns).toBeFocused();
    await page.keyboard.press('ArrowUp');
    await expect(shipping).toBeFocused();
    await expect(shipping).toHaveAttribute('aria-expanded', 'true');
    await expect(payment).toHaveAttribute('aria-expanded', 'false');

    await postalCode.focus();
    await page.keyboard.press('Home');
    await expect(postalCode).toBeFocused();
  });

  test('opens a short panel gradually and keeps its height when reversing direction', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await page.goto(getPlaygroundScenarioPath(defaultScenarioId));

    const trigger = page.getByTestId('accordion').getByRole('button', { name: 'Оплата' });
    const panel = page.locator(`[id="${await trigger.getAttribute('aria-controls')}"]`);
    await panel.evaluate((element) => {
      element.style.setProperty('--admiral-animation-motion-duration-medium-2', '2s');
      element.style.setProperty('--admiral-animation-motion-duration-short-4', '2s');
    });
    const measureTransition = (progress: number) =>
      panel.evaluate((element, time) => {
        const transition = (element.getAnimations() as CSSTransition[]).find(
          (animation) => animation.transitionProperty === 'grid-template-rows',
        )!;
        const duration = Number(transition.effect!.getComputedTiming().duration);
        transition.pause();
        transition.currentTime = duration * time;
        return element.getBoundingClientRect().height;
      }, progress);

    await trigger.press('Enter');
    await expect(panel).toHaveCSS('overflow', 'hidden');
    const earlyOpening = await measureTransition(0.1);
    const opening = await measureTransition(0.5);
    const contentHeight = await panel.evaluate((element) => element.firstElementChild!.getBoundingClientRect().height);
    expect(earlyOpening).toBeGreaterThan(0);
    expect(opening).toBeGreaterThan(earlyOpening);
    expect(opening).toBeLessThan(contentHeight - 1);
    await trigger.press('Enter');
    const closing = await measureTransition(0);
    expect(Math.abs(closing - opening)).toBeLessThan(1);
    await expect(panel).toHaveAttribute('inert', '');

    const midClosing = await measureTransition(0.5);
    expect(midClosing).toBeLessThan(closing);
    expect(midClosing).toBeGreaterThan(0);
    await trigger.press('Enter');
    const reopening = await measureTransition(0);
    expect(Math.abs(reopening - midClosing)).toBeLessThan(1);
    await expect(panel).not.toHaveAttribute('inert');
  });

  test('scrolls content above the viewport height and shrinks when it fits again', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await page.goto(getPlaygroundScenarioPath(statesScenarioId));

    const trigger = page.getByTestId('accordion').getByRole('button', { name: 'Оплата' });
    const panel = page.locator(`[id="${await trigger.getAttribute('aria-controls')}"]`);
    await panel.evaluate((element) => element.style.setProperty('--admiral-animation-motion-duration-medium-2', '2s'));

    await trigger.press('Enter');
    const heightDuringOpening = await panel.evaluate((element) => {
      const spacer = document.createElement('div');
      spacer.setAttribute('data-resizable-content', '');
      spacer.style.height = `${window.innerHeight + 200}px`;
      element.firstElementChild!.append(spacer);
      return element.getBoundingClientRect().height;
    });

    await panel.evaluate((element) => element.getAnimations().forEach((transition) => transition.finish()));
    const openHeight = (await panel.boundingBox())!.height;
    expect(heightDuringOpening).toBeLessThan(openHeight);
    expect(openHeight).toBeCloseTo(await page.evaluate(() => window.innerHeight), 0);

    const scrollTop = await panel.evaluate((element) => {
      const content = element.firstElementChild!;
      content.scrollTop = content.scrollHeight;
      return content.scrollTop;
    });
    expect(scrollTop).toBeGreaterThan(200);

    await panel.locator('[data-resizable-content]').evaluate((element) => (element.style.height = '100px'));
    const resizedHeight = (await panel.boundingBox())!.height;
    expect(resizedHeight).toBeLessThan(openHeight);
    expect(resizedHeight).toBeGreaterThan(100);
    const remainingOverflow = await panel.evaluate((element) => {
      const content = element.firstElementChild!;
      return content.scrollHeight - content.clientHeight;
    });
    expect(remainingOverflow).toBe(0);
  });

  test('scrolls content inside the configured height limit', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await page.goto(getPlaygroundScenarioPath(statesScenarioId));

    const component = page.getByTestId('accordion');
    await component.getByRole('button', { name: 'Возврат' }).press('Enter');
    const panel = component.getByRole('group', { name: 'Возврат' });
    await expect(panel).toHaveCSS('height', '180px');

    const scrollTop = await panel.evaluate((element) => {
      const content = element.firstElementChild!;
      content.scrollTop = content.scrollHeight;
      return content.scrollTop;
    });
    expect(scrollTop).toBeGreaterThan(0);
  });

  test('matches the panel duration and easing when rotating the chevron', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await page.goto(getPlaygroundScenarioPath(defaultScenarioId));

    const trigger = page.getByTestId('accordion').getByRole('button', { name: 'Оплата' });
    const chevron = trigger.locator('svg');
    const panel = page.locator(`[id="${await trigger.getAttribute('aria-controls')}"]`);

    for (const { expanded, duration, easing } of [
      { expanded: 'true', duration: '0.3s', easing: 'cubic-bezier(0.05, 0.6, 0.2, 1)' },
      { expanded: 'false', duration: '0.2s', easing: 'cubic-bezier(0.3, 0, 0.8, 0.15)' },
    ]) {
      await trigger.press('Enter');
      await expect(trigger).toHaveAttribute('aria-expanded', expanded);

      await expect(chevron).toHaveCSS('transition-duration', duration);
      await expect(chevron).toHaveCSS('transition-timing-function', easing);
      await expect(panel).toHaveCSS('transition-property', 'grid-template-rows, visibility');
      await expect(panel).toHaveCSS('transition-duration', `${duration}, ${duration}`);
      await expect(panel).toHaveCSS('transition-timing-function', `${easing}, ${easing}`);
    }
  });

  test('opens and closes custom content immediately with reduced motion', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto(getPlaygroundScenarioPath(statesScenarioId));

    const component = page.getByTestId('accordion');
    const trigger = component.getByRole('button', { name: 'Доставка' });
    const panel = page.locator(`[id="${await trigger.getAttribute('aria-controls')}"]`);
    const postalCode = component.getByRole('textbox', { name: 'Почтовый индекс' });
    const chevron = trigger.locator('svg');

    await expect(postalCode).toBeVisible();
    await postalCode.focus();
    for (const expanded of [false, true]) {
      await trigger.evaluate((element) => (element as HTMLButtonElement).click());
      await expect(trigger).toHaveAttribute('aria-expanded', String(expanded));
      await expect(trigger).toBeFocused();
      await expect(panel).toHaveCSS('transition-duration', '0s');
      expect((await panel.boundingBox())!.height > 0).toBe(expanded);
      await expect(chevron).toHaveCSS('transition-duration', '0s');
      await expect(postalCode).toHaveCount(Number(expanded));
    }
    await expect(postalCode).toBeVisible();
  });
});
