import type { Page, Locator } from '@playwright/test';
import { BasePage } from './BasePage';

export class DashboardPage extends BasePage {
  readonly path = '/dashboard';
  readonly heading: Locator;
  readonly welcomeMessage: Locator;
  readonly logoutButton: Locator;
  readonly myProfileButton: Locator;
  readonly employeeDirectoryButton: Locator;

  constructor(page: Page) {
    super(page);
    this.heading = page.getByRole('heading', { name: 'Dashboard' });
    this.welcomeMessage = page.getByText('Welcome to the main application!');
    this.myProfileButton = page.getByRole('button', { name: 'My Profile' });
    this.employeeDirectoryButton = page.getByRole('button', { name: 'Employee Directory' });
    this.logoutButton = page.getByRole('button', { name: 'Logout' });
  }
}