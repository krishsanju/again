import type { Page, Locator } from '@playwright/test';
import { BasePage } from './BasePage';

export class EmployeeDirectoryPage extends BasePage {
  readonly path = '/directory';
  readonly heading: Locator;
  readonly profileGrid: Locator;

  constructor(page: Page) {
    super(page);
    this.heading = page.getByRole('heading', { name: 'Employee Directory' });
    this.profileGrid = page.locator('.profile-grid');
  }

  getProfileCardByText(name: string): Locator {
    return this.profileGrid.getByRole('heading', { name });
  }

  getProfileCardLinkByUserId(userId: string): Locator {
    return this.page.locator(`a[href="/profiles/${userId}"]`);
  }
}