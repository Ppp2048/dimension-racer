import { expect, test } from '@playwright/test';

test('loads and renders the scene without browser errors', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('console', message => {
    if (message.type() === 'error') errors.push(message.text());
  });

  // Count real WebGL draw calls without changing the application.
  await page.addInitScript(() => {
    const original = WebGL2RenderingContext.prototype.drawElements;
    WebGL2RenderingContext.prototype.drawElements = function (...args) {
      document.documentElement.dataset.webglDrawn = 'true';
      return original.apply(this, args);
    };
  });

  const response = await page.goto('/');
  expect(response?.ok()).toBe(true);
  await expect(page).toHaveTitle('Dimension Racer');
  await expect(page.locator('canvas')).toBeVisible();
  await expect(page.locator('html')).toHaveAttribute('data-webgl-drawn', 'true');
  expect(errors).toEqual([]);
});
