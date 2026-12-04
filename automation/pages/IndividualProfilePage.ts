import type { Page, Locator } from '@playwright/test';
import { BasePage } from './BasePage';

export class IndividualProfilePage extends BasePage {
  // Path is dynamic, so we don't define a static one.
  readonly path: string;
  readonly heading: Locator;
  readonly bioSection: Locator;
  readonly workSection: Locator;
  readonly interestsSection: Locator;
  readonly chatButton: Locator;
  readonly backLink: Locator;
  readonly errorMessage: Locator;

  constructor(page: Page, userId?: string) {
    super(page);
    this.path = `/profiles/${userId}`;
    this.heading = page.getByRole('heading', { level: 2 });
    this.bioSection = page.locator('.profile-section:has(h3:text("Bio"))');
    this.workSection = page.locator('.profile-section:has(h3:text("Work"))');
    this.interestsSection = page.locator('.profile-section:has(h3:text("Interests"))');
    this.chatButton = page.getByRole('button', { name: 'Start Chat' });
    this.backLink = page.getByRole('link', { name: 'Back to Directory' });
    this.errorMessage = page.locator('div[style*="color: red"]');
  }

  async goto(userId: string): Promise<void> {
    await this.page.goto(`/profiles/${userId}`);
  }

  getInterestTag(name: string): Locator {
    return this.interestsSection.getByText(name, { exact: true });
  }
}