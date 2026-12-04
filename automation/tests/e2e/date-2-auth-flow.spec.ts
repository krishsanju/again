import { test, expect } from '../../fixtures/test';

test.describe('Authentication Flow', () => {
  test('should allow a user to register and redirect them to the login page', async ({ page, mockApi }) => {
    mockApi.on('POST', '/api/register', {
      status: 201,
      json: { id: 'user-123', email: 'new.user@example.com' },
    });

    await page.goto('/register');
    await expect(page.getByRole('heading', { name: 'Register for an Account' })).toBeVisible();

    await page.getByLabel('Email Address').fill('new.user@example.com');
    await page.getByLabel('Password').fill('password123');
    await page.getByRole('button', { name: 'Register' }).click();

    await expect(page.getByText('Registration successful! Redirecting to login...')).toBeVisible();

    // The app waits 2 seconds before redirecting
    await page.waitForURL('/login', { timeout: 3000 });
    await expect(page.getByRole('heading', { name: 'Login' })).toBeVisible();
  });

  test('should show an error message if registration fails due to an existing user', async ({ page, mockApi }) => {
    mockApi.on('POST', '/api/register', {
      status: 409,
      json: { message: 'User with this email already exists' },
    });

    await page.goto('/register');
    await page.getByLabel('Email Address').fill('existing.user@example.com');
    await page.getByLabel('Password').fill('password123');
    await page.getByRole('button', { name: 'Register' }).click();

    await expect(page.getByText('User with this email already exists')).toBeVisible();
    expect(page.url()).toContain('/register');
  });

  test('should allow a registered user to log in and be redirected to the dashboard', async ({ page, mockApi }) => {
    mockApi.on('POST', '/api/login', {
      status: 200,
      json: { access_token: 'fake-jwt-token' },
    });

    await page.goto('/login');
    await expect(page.getByRole('heading', { name: 'Login' })).toBeVisible();

    await page.getByLabel('Email Address').fill('test.user@example.com');
    await page.getByLabel('Password').fill('password123');
    await page.getByRole('button', { name: 'Login' }).click();

    await expect(page).toHaveURL('/dashboard');
    await expect(page.getByRole('heading', { name: 'Dashboard' })).toBeVisible();
    await expect(page.getByText('Welcome to the main application!')).toBeVisible();
  });

  test('should show an error message on login with invalid credentials', async ({ page, mockApi }) => {
    mockApi.on('POST', '/api/login', {
      status: 401,
      json: { message: 'Invalid credentials' },
    });

    await page.goto('/login');
    await page.getByLabel('Email Address').fill('test.user@example.com');
    await page.getByLabel('Password').fill('wrong-password');
    await page.getByRole('button', { name: 'Login' }).click();

    await expect(page.getByText('Login failed. Please check your credentials.')).toBeVisible();
    expect(page.url()).toContain('/login');
  });

  test('should redirect authenticated users from login page to dashboard', async ({ page }) => {
    // This test simulates a user who is already logged in (has a token)
    // and tries to visit the login page.
    await page.addInitScript(() => {
      window.localStorage.setItem('token', 'fake-jwt-token');
    });

    await page.goto('/login');

    // The redirection should be immediate
    await expect(page).toHaveURL('/dashboard');
    await expect(page.getByRole('heading', { name: 'Dashboard' })).toBeVisible();
  });
});
