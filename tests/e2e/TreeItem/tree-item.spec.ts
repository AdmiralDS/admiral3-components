import { expect, test } from '@playwright/test';

import { getPlaygroundScenarioPath, getTabKey, resolveCssColorToken } from '../utils';

test('TreeItem exposes one Tab stop and keeps selection separate from focus and expansion', async ({
  page,
  browserName,
}) => {
  await page.goto(getPlaygroundScenarioPath('tree-item/navigation'));
  const tree = page.getByRole('tree', { name: 'Выбор строки' });
  const branch = tree.getByRole('treeitem', { name: 'Ветка' });
  const child = tree.getByRole('treeitem', { name: 'Потомок' });

  await page.getByRole('button', { name: 'Перед деревом' }).focus();
  await page.keyboard.press(getTabKey(browserName));
  await expect(branch).toBeFocused();
  await expect(branch).toHaveAttribute('aria-selected', 'true');
  await expect(branch.getByText('Ветка')).toHaveCSS('outline-style', 'solid');

  await page.keyboard.press('Enter');
  await expect(branch).toHaveAttribute('aria-expanded', 'true');
  await expect(branch).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(branch).toHaveAttribute('aria-expanded', 'false');
  await expect(child).toHaveCount(0);
  await page.keyboard.press('Enter');
  await expect(branch).toHaveAttribute('aria-expanded', 'true');
  await expect(branch).toHaveAttribute('aria-selected', 'true');
  await page.keyboard.press('ArrowDown');
  await expect(child).toBeFocused();
  await expect(child).toHaveAttribute('aria-selected', 'false');
  await page.keyboard.press('Space');
  await expect(child).toHaveAttribute('aria-selected', 'false');
  await page.keyboard.press('Enter');
  await expect(child).toHaveAttribute('aria-selected', 'true');
  await expect(branch).toHaveAttribute('aria-selected', 'false');

  await page.keyboard.press(getTabKey(browserName));
  await expect(page.getByRole('button', { name: 'После дерева' })).toBeFocused();
  await page.keyboard.press(getTabKey(browserName));
  const check = page.getByRole('treeitem', { name: 'Чекбокс' });
  await expect(check).toBeFocused();
  await expect(check).toHaveAttribute('aria-checked', 'mixed');
  await page.keyboard.press('Space');
  await expect(check).toHaveAttribute('aria-checked', 'true');
});

test('TreeItem wraps by default and supports caller-supplied truncation styles', async ({ page }) => {
  await page.goto(getPlaygroundScenarioPath('tree-item/navigation'));
  const tree = page.getByRole('tree', { name: 'Выбор строки' });
  const branch = tree.getByRole('treeitem', { name: 'Ветка' });
  await expect(branch).toHaveCSS('height', '40px');
  await branch.press('Enter');
  await expect(tree.getByRole('treeitem', { name: 'Потомок' })).toHaveCSS('height', '32px');

  const label = 'Длинная подпись узла, которая занимает несколько строк на узком экране';
  const wrapped = tree.getByRole('treeitem', { name: label, exact: true });
  const ellipsis = tree.getByRole('treeitem', { name: `${label} с троеточием` });
  await expect(ellipsis).toHaveCSS('height', '24px');
  await expect(ellipsis.getByText(`${label} с троеточием`)).toHaveCSS('text-overflow', 'ellipsis');
  expect((await wrapped.boundingBox())?.height).toBeGreaterThan(24);
});

for (const viewportWidth of [390, 1280]) {
  test(`TreeView keeps its width when collapsing and reopening at ${viewportWidth}px`, async ({ page }) => {
    await page.setViewportSize({ width: viewportWidth, height: 900 });
    await page.goto(getPlaygroundScenarioPath('tree-item/tree-view'));
    const tree = page.getByRole('tree', { name: 'TreeView' });
    const branch = tree.getByRole('treeitem', { name: 'Документы', exact: true });
    const group = tree.getByRole('group');
    const child = group.getByRole('treeitem', { name: /^Отчёты/ });
    const width = await tree.evaluate((element) => element.getBoundingClientRect().width);
    if (viewportWidth > 768) {
      expect(width).toBe(768);
    } else {
      expect(width).toBeGreaterThan(0);
      expect(width).toBeLessThanOrEqual(viewportWidth);
    }

    await branch.focus();
    await page.keyboard.press('ArrowRight');
    await expect(child).toBeFocused();
    await page.keyboard.press('ArrowLeft');
    await expect(branch).toBeFocused();
    await page.keyboard.press('ArrowLeft');
    await expect(branch).toHaveAttribute('aria-expanded', 'false');
    await expect(group).toHaveCount(0);
    await expect(tree).toHaveCSS('width', `${width}px`);
    await expect(branch).toBeFocused();

    await page.keyboard.press('ArrowRight');
    await expect(branch).toHaveAttribute('aria-expanded', 'true');
    await expect(branch).toHaveAttribute('aria-owns', /\S/);
    await expect(group).toHaveAttribute('id', (await branch.getAttribute('aria-owns')) ?? '');
    await expect(tree).toHaveCSS('width', `${width}px`);
    await expect(branch).toBeFocused();
  });
}

test('Select Tree allows disclosure when checking is unavailable and skips disabled leaves', async ({ page }) => {
  await page.goto(getPlaygroundScenarioPath('tree-item/select-tree'));
  const tree = page.getByRole('tree', { name: 'Select Tree' });
  const archive = tree.getByRole('treeitem', { name: 'Архив', exact: true });

  await archive.focus();
  await page.keyboard.press('Space');
  await expect(archive).toHaveAttribute('aria-checked', 'false');
  await expect(archive).toHaveAccessibleDescription('Выбор недоступен');
  await expect(archive).not.toHaveAttribute('aria-disabled');
  await page.keyboard.press('Enter');
  await expect(archive).toHaveAttribute('aria-expanded', 'true');
  const archived = tree.getByRole('treeitem', { name: 'Архивные документы' });
  await expect(archived).toHaveAttribute('aria-disabled', 'true');
  await page.keyboard.press('ArrowRight');
  await expect(archive).toBeFocused();
  await page.keyboard.press('ArrowDown');
  await expect(archive).toBeFocused();
  await archived.getByText('Архивные документы', { exact: true }).click();
  await expect(archived).toHaveAttribute('aria-checked', 'false');
  await expect(archive).toBeFocused();
});

test('a deep row keeps its label and focus ring without horizontal overflow', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 900 });
  await page.goto(getPlaygroundScenarioPath('tree-item/overflow'));
  const tree = page.getByRole('tree', { name: 'Глубокое дерево' });
  const leaf = tree.getByRole('treeitem', { name: 'Глубоко вложенный документ' });
  const label = leaf.getByText('Глубоко вложенный документ');

  await leaf.press('ArrowDown');
  await expect(leaf).toBeFocused();
  await expect(leaf).toHaveAttribute('aria-level', '12');
  await expect(label).toHaveCSS('outline-style', 'solid');
  expect((await label.boundingBox())?.width).toBeGreaterThanOrEqual(64);
  expect(await tree.evaluate((element) => element.scrollWidth)).toBe(
    await tree.evaluate((element) => element.clientWidth),
  );
});

for (const { scenario, title, item, attribute } of [
  { scenario: 'tree-view', title: 'TreeView', item: /^Отчёты/, attribute: 'aria-selected' },
  { scenario: 'select-tree', title: 'Select Tree', item: 'Отчёты', attribute: 'data-highlighted' },
] as const) {
  test(`${title} shows the row highlight during interaction and clears it on blur`, async ({ page }) => {
    await page.goto(getPlaygroundScenarioPath(`tree-item/${scenario}`));
    const row = page.getByRole('tree', { name: title }).getByRole('treeitem', { name: item });
    const selected = await resolveCssColorToken(page, '--admiral-color-neutral-base-invisible-focus');

    await expect(row).not.toHaveCSS('background-color', selected);
    await row.click();
    await expect(row).toHaveAttribute(attribute, attribute === 'aria-selected' ? 'true' : '');
    await expect(row).toHaveCSS('background-color', selected);

    await page.locator('.playground-content').click({ position: { x: 1, y: 1 } });
    await expect(row).not.toHaveCSS('background-color', selected);
    if (attribute === 'data-highlighted') await expect(row).toHaveAttribute('aria-checked', 'true');
  });
}
