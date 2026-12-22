import { test, expect } from '@playwright/test';

test('homepage and health endpoint respond @smoke', async ({ page, request }) => {
  const health = await request.get('/api/health');
  expect(health.ok()).toBeTruthy();
  expect((await health.json()).status).toBe('ok');
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Small app. Big workflow.' })).toBeVisible();
  await expect(page.getByTestId('total')).toHaveText('$19.99');
});

test('cart recalculates and removes shipping @smoke', async ({ page }) => {
  await page.goto('/');
  const plus = page.getByRole('button', { name: 'Increase quantity' });
  await plus.click();
  await expect(page.getByTestId('total')).toHaveText('$34.99');
  await plus.click();
  await expect(page.getByTestId('shipping')).toHaveText('$4.99');
  await plus.click();
  await expect(page.getByTestId('shipping')).toHaveText('Free');
  await expect(page.getByTestId('total')).toHaveText('$60.00');
  await page.getByRole('button', { name: 'Decrease quantity' }).click();
  await expect(page.getByTestId('total')).toHaveText('$49.99');
});

test('quantity cannot go outside the supported range', async ({ page }) => {
  await page.goto('/');
  const minus = page.getByRole('button', { name: 'Decrease quantity' });
  const plus = page.getByRole('button', { name: 'Increase quantity' });
  await expect(minus).toBeDisabled();
  for (let i = 0; i < 9; i++) await plus.click();
  await expect(page.getByLabel('Quantity', { exact: true })).toHaveText('10');
  await expect(plus).toBeDisabled();
  await expect(page.getByTestId('total')).toHaveText('$150.00');
});
