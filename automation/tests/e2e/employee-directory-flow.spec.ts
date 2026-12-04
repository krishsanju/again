import { test, expect } from '../../fixtures/test';
import { DashboardPage } from '../../pages/DashboardPage';
import { EmployeeDirectoryPage } from '../../pages/EmployeeDirectoryPage';

const mockProfiles = [
  {
    user_id: 'user-id-1',
    display_name: 'Alice',
    bio: 'Frontend dev',
    interests: ['React', 'CSS'],
    work: 'Engineer',
  },
  {
    user_id: 'user-id-2',
    display_name: 'Bob',
    bio: 'Backend dev',
    interests: ['NestJS', 'Databases'],
    work: 'Senior Engineer',
  },
];

test.describe('E2E Employee Directory Flow', () => {
  test.beforeEach(async ({ page, mockApi }) => {
    // All tests in this suite require an authenticated user
    await page.addInitScript(() => {
      window.localStorage.setItem('token', 'fake-jwt-token-for-directory');
    });

    // Mock the profiles API endpoint
    mockApi.on('GET', '/api/profiles', {
      status: 200,
      json: mockProfiles,
    });
  });

  test('should display a list of employee profiles and allow navigation', async ({ page, mockApi }) => {
    const dashboardPage = new DashboardPage(page);
    const employeeDirectoryPage = new EmployeeDirectoryPage(page);

    // Mock the individual profile endpoint to avoid unmocked call errors during navigation
    mockApi.on('GET', `/api/profiles/user-id-1`, {
      status: 200,
      json: mockProfiles[0],
    });

    // Start at the dashboard
    await dashboardPage.goto();
    await expect(dashboardPage.heading).toBeVisible();

    // Navigate to the employee directory
    await dashboardPage.employeeDirectoryButton.click();
    await expect(page).toHaveURL(employeeDirectoryPage.path);
    await expect(employeeDirectoryPage.heading).toBeVisible();

    // Verify that profile cards are rendered for each mock profile
    await expect(employeeDirectoryPage.getProfileCardByText('Alice')).toBeVisible();
    await expect(employeeDirectoryPage.getProfileCardByText('Bob')).toBeVisible();

    // Find the link for the first profile
    const aliceProfileCard = employeeDirectoryPage.getProfileCardLinkByUserId('user-id-1');
    await expect(aliceProfileCard).toBeVisible();

    // Click on a profile card and verify navigation
    await aliceProfileCard.click();
    await expect(page).toHaveURL('/profiles/user-id-1');
    
    // The content of the individual profile page is tested in its own spec file.
    // Here, we just confirm navigation was successful.
  });

  test('should show an error message if fetching profiles fails', async ({ page, mockApi }) => {
    // Override the mock for this specific test
    mockApi.on('GET', '/api/profiles', {
      status: 500,
      json: { message: 'Server is down' },
    });

    const employeeDirectoryPage = new EmployeeDirectoryPage(page);
    await employeeDirectoryPage.goto();

    await expect(page.getByText('Error: Server is down')).toBeVisible();
  });
});