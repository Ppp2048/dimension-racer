import { expect, test } from '@playwright/test';
import { readFile } from 'node:fs/promises';
import { generate } from '../experiments/route-graph/graph';

test('renders, explores and exports the seeded road network', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('console', msg => { if (msg.type() === 'error') errors.push(msg.text()); });
  await page.addInitScript(() => {
    const draw = WebGL2RenderingContext.prototype.drawElements;
    WebGL2RenderingContext.prototype.drawElements = function (...args) {
      if (args[1] > 0) document.documentElement.dataset.drawn = 'true';
      return draw.apply(this, args);
    };
  });
  await page.goto('/experiments/route-graph/?seed=2048');
  await expect(page.locator('html')).toHaveAttribute('data-drawn', 'true');
  await expect(page.locator('#valid')).toHaveText('Connected');
  await expect(page.locator('#stats b')).toHaveText(['62', '45', '5']);
  const selection = page.locator('#selection');
  await expect(selection.locator('button')).toHaveCount(3);
  for (const [exit, dest] of [['Road to J8', 'J8'], ['Road to JX', 'JX'], ['Portal to Lost Ages', 'J5']]) {
    await page.getByRole('button', { name: 'Generate' }).click();
    await selection.getByText(exit, { exact: false }).click();
    await expect(selection.locator('small')).toHaveText(dest);
  }
  await expect(selection.locator('.row')).toContainText('Lost Ages');
  await page.locator('#worlds').getByText('Celestial Divide').click();
  await expect(selection.locator('.row')).toContainText('Celestial Divide');
  await page.locator('#orbit').click();
  await expect(page.locator('#orbit')).toHaveAttribute('aria-pressed', 'true');
  await page.locator('#plus').click();
  await page.locator('#fit').click();
  await page.locator('#motion').click();
  await expect(page.locator('#motion')).toHaveAttribute('aria-label', 'Resume flow');
  const input = page.getByLabel('Seed', { exact: true });
  await input.fill('4294967296');
  await input.press('Enter');
  expect(await input.evaluate((el: HTMLInputElement) => el.validity.valid)).toBe(false);
  await input.fill('12345');
  await input.press('Enter');
  await expect(page).toHaveURL(/seed=12345$/);
  await expect(page.locator('#valid')).toHaveText('Connected');
  const download = page.waitForEvent('download');
  await page.locator('#export').click();
  const file = await download;
  expect(file.suggestedFilename()).toBe('routes-12345.json');
  const graph = JSON.parse(await readFile(await file.path(), 'utf8'));
  expect(graph).toEqual(generate(12345));

  await page.setViewportSize({width:390, height:844});
  await page.locator('#plan').click();
  await expect(page.locator('#viewport .tag.side')).toHaveCount(5);
  await expect(page.getByLabel('Directed road network')).toBeVisible();
  expect(await page.evaluate(() => document.body.scrollWidth <= innerWidth)).toBe(true);
  expect(errors).toEqual([]);
});
