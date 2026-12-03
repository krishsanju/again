import { test, expect } from '../../fixtures/test';

test.describe('DATE-2: Monorepo Scaffolding', () => {
  test('The scaffolded frontend should render the placeholder page', async ({ page, pageErrors }) => {
    // This test verifies the default Vite/React app from /frontend renders correctly.
    // The mockApi fixture will automatically ensure no unexpected backend calls are made.
    await page.goto('/');

    await expect(page).toHaveTitle('Dating App');

    await expect(page.getByRole('heading', { name: 'Dating App Frontend' })).toBeVisible();
    await expect(page.getByText('This is the placeholder for the React application.')).toBeVisible();

    expect(pageErrors, 'The page should load without any console errors').toEqual([]);
  });
});
