import type { Page, Locator } from '@playwright/test';
import { BasePage } from './BasePage';

export class ProfilePage extends BasePage {
  readonly path = '/profile';
  readonly heading: Locator;
  readonly displayNameInput: Locator;
  readonly bioInput: Locator;
  readonly workInput: Locator;
  readonly interestsInput: Locator;
  readonly saveButton: Locator;
  readonly successMessage: Locator;
  readonly errorMessage: Locator;
  readonly dashboardLink: Locator;

  constructor(page: Page) {
    super(page);
    this.heading = page.getByRole('heading', { name: 'My Profile' });
    this.displayNameInput = page.getByLabel('Display Name');
    this.bioInput = page.getByLabel('Bio');
    this.workInput = page.getByLabel('Work');
    this.interestsInput = page.getByLabel('Interests (comma-separated)');
    this.saveButton = page.getByRole('button', { name: 'Save Profile' });
    this.successMessage = page.getByText('Profile updated successfully!');
    this.errorMessage = page.locator('p[style*="color: red"]');
    this.dashboardLink = page.getByRole('link', { name: 'Back to Dashboard' });
  }

  async updateProfile(data: {
    displayName?: string;
    bio?: string;
    work?: string;
    interests?: string;
  }): Promise<void> {
    if (data.displayName !== undefined) await this.displayNameInput.fill(data.displayName);
    if (data.bio !== undefined) await this.bioInput.fill(data.bio);
    if (data.work !== undefined) await this.workInput.fill(data.work);
    if (data.interests !== undefined) await this.interestsInput.fill(data.interests);
    await this.saveButton.click();
  }
}