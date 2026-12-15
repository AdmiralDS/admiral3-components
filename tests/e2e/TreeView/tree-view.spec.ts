import { expect, test } from '@playwright/test';

import { getPlaygroundScenarioPath, getTabKey } from '../utils';

test('TreeView uses one Tab stop and separates focus from expansion', async ({ page, browserName }) => {
  await page.goto(getPlaygroundScenarioPath('tree-view/dirty'));
  const tree = page.getByRole('tree', { name: 'Проверка TreeView' });
  const documents = tree.getByRole('treeitem', { name: 'Документы', exact: true });
  const reports = tree.getByRole('treeitem', { name: 'Отчёты', exact: true });
  const archive = tree.getByRole('treeitem', { name: 'Архив', exact: true });

  await page.getByRole('button', { name: 'Перед деревом' }).focus();
  await page.keyboard.press(getTabKey(browserName));
  await expect(documents).toBeFocused();
  await expect(documents.getByText('Документы')).toHaveCSS('outline-style', 'solid');
  await page.keyboard.press('ArrowDown');
  await expect(reports).toBeFocused();
  await page.keyboard.press('End');
  await expect(archive).toBeFocused();
  await page.keyboard.press('Home');
  await expect(documents).toBeFocused();

  await page.keyboard.press('Enter');
  await expect(documents).toHaveAttribute('aria-expanded', 'false');
  await expect(reports).toHaveCount(0);
  await documents.getByText('Документы').click();
  await expect(documents).toHaveAttribute('aria-expanded', 'false');
  await page.keyboard.press('Space');
  await expect(documents).toHaveAttribute('aria-expanded', 'false');
  await documents.getByRole('button', { includeHidden: true }).click();
  await expect(documents).toHaveAttribute('aria-expanded', 'true');
  await page.keyboard.press('ArrowRight');
  await expect(reports).toBeFocused();
  await page.keyboard.press('ArrowLeft');
  await expect(reports).toHaveAttribute('aria-expanded', 'false');
  await page.keyboard.press('ArrowLeft');
  await expect(documents).toBeFocused();
  await page.keyboard.press(getTabKey(browserName));
  await expect(page.getByRole('button', { name: 'Удалить документы' })).toBeFocused();
});

test('TreeView honors native hidden layout and skips the tree in the Tab order', async ({ page, browserName }) => {
  await page.goto(getPlaygroundScenarioPath('tree-view/dirty'));
  const tree = page.locator('[aria-label="Проверка TreeView"]');
  const before = page.getByRole('button', { name: 'Перед деревом' });
  const after = page.getByRole('button', { name: 'Удалить документы' });

  await tree.evaluate((element) => {
    element.setAttribute('hidden', '');
  });
  await expect(tree).toHaveCSS('display', 'none');
  await before.focus();
  await page.keyboard.press(getTabKey(browserName));
  await expect(after).toBeFocused();

  await tree.evaluate((element) => {
    element.removeAttribute('hidden');
  });
  await expect(tree).toHaveCSS('display', 'grid');
  await before.focus();
  await page.keyboard.press(getTabKey(browserName));
  await expect(tree.getByRole('treeitem', { name: 'Документы', exact: true })).toBeFocused();
});

test('TreeView restores focus after external collapse or removal and preserves outside focus', async ({ page }) => {
  await page.goto(getPlaygroundScenarioPath('tree-view/dirty'));
  const annual = page.getByRole('treeitem', { name: 'Годовой отчёт' });
  const documents = page.getByRole('treeitem', { name: 'Документы', exact: true });
  const archive = page.getByRole('treeitem', { name: 'Архив' });
  await annual.press('F2');
  await expect(documents).toBeFocused();
  await expect(annual).toHaveCount(0);
  await documents.press('Delete');
  await expect(archive).toBeFocused();

  await page.reload();
  await annual.focus();
  const outside = page.getByRole('button', { name: 'Удалить документы' });
  await outside.focus();
  await outside.press('Enter');
  await expect(outside).toBeFocused();
  await expect(annual).toHaveCount(0);
});

test('TreeView uses CSS direction for the closed chevron and horizontal navigation', async ({ page }) => {
  await page.goto(getPlaygroundScenarioPath('tree-view/dirty'));
  const tree = page.getByRole('tree', { name: 'Проверка TreeView' });
  const documents = tree.getByRole('treeitem', { name: 'Документы', exact: true });
  await documents.press('Enter');

  const chevron = documents.getByRole('button', { name: 'Раскрыть: Документы' });
  const glyphs = chevron.locator('svg');
  await expect(glyphs.first()).toBeInViewport();
  await expect(glyphs.last()).not.toBeInViewport();

  await tree.evaluate((element) => {
    element.style.direction = 'rtl';
  });
  await expect(glyphs.first()).not.toBeInViewport();
  await expect(glyphs.last()).toBeInViewport();
  await documents.press('ArrowLeft');
  await expect(documents).toHaveAttribute('aria-expanded', 'true');
  await expect(documents.getByRole('button', { name: 'Свернуть: Документы' })).toBeVisible();
});

test('TreeView keeps a stable width and readable deep labels on mobile', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 900 });
  await page.goto(getPlaygroundScenarioPath('tree-view/dirty'));
  const tree = page.getByRole('tree', { name: 'Проверка TreeView' });
  const deep = tree.getByRole('treeitem', { name: /Глубокий узел/ });
  const width = await tree.evaluate((element) => element.clientWidth);
  await expect(deep).toHaveAttribute('aria-level', '12');
  expect((await deep.getByText(/Глубокий узел/).boundingBox())?.width).toBeGreaterThan(0);
  expect(await tree.evaluate((element) => element.scrollWidth)).toBe(width);
  await tree.getByRole('treeitem', { name: 'Документы', exact: true }).press('Enter');
  await expect(deep).toHaveCount(0);
  expect(await tree.evaluate((element) => element.clientWidth)).toBe(width);
});

test('TreeView applies an 8 px gap between rows across nested groups', async ({ page }) => {
  await page.goto(getPlaygroundScenarioPath('tree-view/dirty'));
  const tree = page.getByRole('tree', { name: 'Проверка TreeView' });
  await expect(tree).toHaveCSS('row-gap', '8px');
  await expect(tree.getByRole('group').first()).toHaveCSS('row-gap', '8px');

  const documents = await tree.getByRole('treeitem', { name: 'Документы', exact: true }).boundingBox();
  const reports = await tree.getByRole('treeitem', { name: 'Отчёты', exact: true }).boundingBox();
  const annual = await tree.getByRole('treeitem', { name: 'Годовой отчёт' }).boundingBox();
  const nextBranch = await tree.getByRole('treeitem', { name: 'Уровень 10', exact: true }).boundingBox();
  if (!documents || !reports || !annual || !nextBranch) throw new Error('Видимые строки дерева не найдены');

  expect(reports.y - documents.y - documents.height).toBeCloseTo(8);
  expect(nextBranch.y - annual.y - annual.height).toBeCloseTo(8);
});

test('TreeView transfers focus when all rows are replaced', async ({ page }) => {
  await page.goto(getPlaygroundScenarioPath('tree-view/dirty'));
  const tree = page.getByRole('tree', { name: 'Проверка TreeView' });
  await tree.getByRole('treeitem', { name: 'Годовой отчёт' }).press('F4');
  await expect(tree.getByRole('treeitem', { name: 'Новые документы' })).toBeFocused();
  await page.keyboard.press('ArrowDown');
  await expect(tree.getByRole('treeitem', { name: 'Новый архив' })).toBeFocused();
});
