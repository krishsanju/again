import { test, expect } from '../../fixtures/test';
import { IndividualProfilePage } from '../../pages/IndividualProfilePage';

const mockProfile = {
  user_id: 'user-id-123',
  display_name: 'Charlie Brown',
  bio: 'Just a friendly colleague trying to connect.',
  interests: ['Comics', 'Baseball', 'Philosophy'],
  work: 'Team Lead',
};

test.describe('DATE-16: Individual Profile View', () => {
  test.beforeEach(async ({ page }) => {
    // All tests require an authenticated user
    await page.addInitScript(() => {
      window.localStorage.setItem('token', 'fake-jwt-token-for-profile-view');
    });
  });

  test('should display the full profile details of a user', async ({ page, mockApi }) => {
    const individualProfilePage = new IndividualProfilePage(page, mockProfile.user_id);

    // Mock the API endpoint for a specific user
    mockApi.on('GET', `/api/profiles/${mockProfile.user_id}`, {
      status: 200,
      json: mockProfile,
    });

    await individualProfilePage.goto(mockProfile.user_id);

    // Assert that all profile details are visible
    await expect(individualProfilePage.heading).toHaveText(mockProfile.display_name);
    await expect(individualProfilePage.bioSection).toContainText(mockProfile.bio);
    await expect(individualProfilePage.workSection).toContainText(mockProfile.work);

    // Assert that interests are displayed
    await expect(individualProfilePage.getInterestTag('Comics')).toBeVisible();
    await expect(individualProfilePage.getInterestTag('Baseball')).toBeVisible();
    await expect(individualProfilePage.getInterestTag('Philosophy')).toBeVisible();

    // Assert that the chat button and back link are present
    await expect(individualProfilePage.chatButton).toBeVisible();
    await expect(individualProfilePage.backLink).toBeVisible();
  });

  test('should show an error message if the profile fails to load', async ({ page, mockApi }) => {
    const userId = 'non-existent-user';
    const individualProfilePage = new IndividualProfilePage(page, userId);

    // Mock a 404 Not Found response
    mockApi.on('GET', `/api/profiles/${userId}`, {
      status: 404,
      json: { message: 'Profile not found' },
    });

    await individualProfilePage.goto(userId);

    // Assert that an error message is displayed
    await expect(individualProfilePage.errorMessage).toBeVisible();
    await expect(individualProfilePage.errorMessage).toHaveText('Error: Profile not found');
    await expect(individualProfilePage.heading).not.toBeVisible();
  });
});