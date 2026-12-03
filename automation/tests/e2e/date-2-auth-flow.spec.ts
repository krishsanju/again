import { test, expect } from '../../fixtures/test';
import { RegisterPage } from '../../pages/RegisterPage';
import { LoginPage } from '../../pages/LoginPage';
import { DashboardPage } from '../../pages/DashboardPage';

const TEST_USER = {
  email: 'test.user@example.com',
  password: 'password123',
};

test.describe('User Authentication Flow', () => {
  test('allows a user to register successfully and redirects to login', async ({ page, mockApi }) => {
    const registerPage = new RegisterPage(page);

    mockApi.on('POST', '/api/register', {
      status: 201,
      json: { id: 'uuid-123', email: TEST_USER.email },
    });

    await registerPage.goto();
    await registerPage.register(TEST_USER.email, TEST_USER.password);

    await expect(registerPage.successMessage).toBeVisible();
    await page.waitForURL('/login');
    expect(page.url()).toContain('/login');
  });

  test('shows an error if registration fails because email is taken', async ({ page, mockApi }) => {
    const registerPage = new RegisterPage(page);

    mockApi.on('POST', '/api/register', {
      status: 409,
      json: { message: 'User with this email already exists' },
    });

    await registerPage.goto();
    await registerPage.register(TEST_USER.email, TEST_USER.password);

    await expect(registerPage.errorMessage).toHaveText('User with this email already exists');
  });

  test('allows a registered user to log in and redirects to dashboard', async ({ page, mockApi }) => {
    const loginPage = new LoginPage(page);
    const dashboardPage = new DashboardPage(page);

    mockApi.on('POST', '/api/login', {
      status: 200,
      json: { access_token: 'fake-jwt-token' },
    });

    await loginPage.goto();
    await loginPage.login(TEST_USER.email, TEST_USER.password);

    await expect(page).toHaveURL('/dashboard');
    await expect(dashboardPage.heading).toBeVisible();

    const token = await page.evaluate(() => localStorage.getItem('token'));
    expect(token).toBe('fake-jwt-token');
  });

  test('shows an error for invalid login credentials', async ({ page, mockApi }) => {
    const loginPage = new LoginPage(page);

    mockApi.on('POST', '/api/login', {
      status: 401,
      json: { message: 'Invalid credentials' },
    });

    await loginPage.goto();
    await loginPage.login('wrong@email.com', 'wrong-password');

    await expect(loginPage.errorMessage).toHaveText('Invalid credentials');
    await expect(page).toHaveURL('/login');
  });

  test('allows a logged in user to log out', async ({ page }) => {
    await page.addInitScript(() => {
      window.localStorage.setItem('token', 'fake-jwt-token');
    });

    const dashboardPage = new DashboardPage(page);
    await dashboardPage.goto();
    await expect(dashboardPage.heading).toBeVisible();

    await dashboardPage.logoutButton.click();

    await expect(page).toHaveURL('/login');
    const token = await page.evaluate(() => localStorage.getItem('token'));
    expect(token).toBeNull();
  });
});

test.describe('Authentication Routing', () => {
  test('redirects unauthenticated user from protected route to login', async ({ page }) => {
    await page.goto('/dashboard');
    await expect(page).toHaveURL('/login');
  });

  test('redirects unauthenticated user from root to login', async ({ page }) => {
    await page.goto('/');
    await expect(page).toHaveURL('/login');
  });

  test('redirects authenticated user from login to dashboard', async ({ page }) => {
    await page.addInitScript(() => {
      window.localStorage.setItem('token', 'fake-jwt-token');
    });

    await page.goto('/login');
    await expect(page).toHaveURL('/dashboard');
  });

  test('redirects authenticated user from register to dashboard', async ({ page }) => {
    await page.addInitScript(() => {
      window.localStorage.setItem('token', 'fake-jwt-token');
    });

    await page.goto('/register');
    await expect(page).toHaveURL('/dashboard');
  });

  test('redirects authenticated user from root to dashboard', async ({ page }) => {
    await page.addInitScript(() => {
      window.localStorage.setItem('token', 'fake-jwt-token');
    });

    await page.goto('/');
    await expect(page).toHaveURL('/dashboard');
  });
});
