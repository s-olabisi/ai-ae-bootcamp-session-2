// @ts-check
const { test, expect } = require('@playwright/test');

test.describe('Items App', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('should display the application header', async ({ page }) => {
    await expect(page.getByText('React Frontend with Node Backend')).toBeVisible();
  });

  test('should load and display items', async ({ page }) => {
    await expect(page.getByText('Loading data...')).toBeVisible();
    await expect(page.getByText('Loading data...')).not.toBeVisible({ timeout: 10000 });
  });

  test('should add a new item', async ({ page }) => {
    // Wait for the form to be ready
    const input = page.getByPlaceholder('Enter item name');
    await expect(input).toBeVisible({ timeout: 10000 });

    const itemName = `E2E Test Item ${Date.now()}`;
    await input.fill(itemName);
    await page.getByRole('button', { name: 'Add Item' }).click();

    await expect(page.getByText(itemName)).toBeVisible({ timeout: 5000 });
  });
});
