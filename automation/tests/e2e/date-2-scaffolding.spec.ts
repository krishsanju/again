import { test, expect } from '../../fixtures/test';

test.describe('DATE-2: Monorepo Scaffolding', () => {
  test('should display the initial scaffolding page', async ({ page, mockApi }) => {
    // The initial page makes no API calls, so no mocks are needed.
    // The mockApi fixture will automatically assert that no unexpected calls were made.
    await page.goto('/');

    await expect(page.getByRole('heading', { name: 'Dating App Frontend' })).toBeVisible();
    await expect(page.getByText('Welcome to the office dating app!')).toBeVisible();
  });
});
