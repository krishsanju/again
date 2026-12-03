import { test, expect } from '../../fixtures/test';

test.describe('Scaffolding', () => {
  test('should display the initial frontend page', async ({ page, mockApi }) => {
    // The mockApi fixture will automatically assert that no unexpected backend calls are made.
    await page.goto('/');

    await expect(page.getByRole('heading', { name: 'Dating App Frontend' })).toBeVisible();
    await expect(page.getByText('React application is running.')).toBeVisible();
  });
});
