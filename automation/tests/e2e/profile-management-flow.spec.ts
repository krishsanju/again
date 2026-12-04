import { test, expect } from '../../fixtures/test';
import { ProfilePage } from '../../pages/ProfilePage';

const existingProfile = {
  id: 'profile-uuid-123',
  user_id: 'user-uuid-456',
  display_name: 'Alex Doe',
  bio: 'Loves coding and coffee.',
  interests: ['React', 'NestJS', 'Playwright'],
  work: 'Software Engineer',
  created_at: new Date().toISOString(),
  updated_at: new Date().toISOString(),
};

test.describe('E2E Profile Management Flow', () => {
  test.beforeEach(async ({ page }) => {
    // All tests in this suite require an authenticated user
    await page.addInitScript(() => {
      window.localStorage.setItem('token', 'fake-jwt-token-for-profile');
    });
  });

  test('should pre-populate the form with existing profile data and allow editing', async ({ page, mockApi }) => {
    const profilePage = new ProfilePage(page);

    // Mock the initial GET request to return an existing profile
    mockApi.on('GET', '/api/profile/me', {
      status: 200,
      json: existingProfile,
    });

    await profilePage.goto();

    // Verify form is pre-populated
    await expect(profilePage.displayNameInput).toHaveValue(existingProfile.display_name);
    await expect(profilePage.bioInput).toHaveValue(existingProfile.bio);
    await expect(profilePage.workInput).toHaveValue(existingProfile.work);
    await expect(profilePage.interestsInput).toHaveValue(existingProfile.interests.join(', '));

    const updatedData = {
      displayName: 'Alex Doe Updated',
      bio: 'Still loves coding and coffee, but also tea.',
    };

    // Mock the PUT request for the update
    mockApi.on('PUT', '/api/profile/me', (call) => {
      expect(call.body.display_name).toBe(updatedData.displayName);
      expect(call.body.bio).toBe(updatedData.bio);
      // Ensure other fields are sent correctly
      expect(call.body.interests).toEqual(existingProfile.interests);
      return {
        status: 200,
        json: { ...existingProfile, ...call.body },
      };
    });

    await profilePage.updateProfile(updatedData);

    // Verify success feedback
    await expect(profilePage.successMessage).toBeVisible();
    await expect(profilePage.errorMessage).not.toBeVisible();
  });

  test('should allow creating a new profile if one does not exist', async ({ page, mockApi }) => {
    const profilePage = new ProfilePage(page);

    // Mock the initial GET request to return 404 Not Found
    mockApi.on('GET', '/api/profile/me', {
      status: 404,
      json: { message: 'Profile not found' },
    });

    await profilePage.goto();

    // Verify form is empty
    await expect(profilePage.displayNameInput).toBeEmpty();
    await expect(profilePage.bioInput).toBeEmpty();
    await expect(profilePage.workInput).toBeEmpty();
    await expect(profilePage.interestsInput).toBeEmpty();

    const newProfileData = {
      displayName: 'Jane Smith',
      bio: 'New to the team!',
      work: 'Product Manager',
      interests: 'agile, user stories, design',
    };

    // Mock the PUT request for creation
    mockApi.on('PUT', '/api/profile/me', (call) => {
      expect(call.body.display_name).toBe(newProfileData.displayName);
      expect(call.body.interests).toEqual(['agile', 'user stories', 'design']);
      return {
        status: 200,
        json: { id: 'new-profile-id', ...call.body },
      };
    });

    await profilePage.updateProfile(newProfileData);

    // Verify success feedback
    await expect(profilePage.successMessage).toBeVisible();
    await expect(profilePage.errorMessage).not.toBeVisible();
  });

  test('should show an error message if profile update fails', async ({ page, mockApi }) => {
    const profilePage = new ProfilePage(page);

    // Mock GET to return 404, simulating creation
    mockApi.on('GET', '/api/profile/me', {
      status: 404,
      json: { message: 'Profile not found' },
    });

    // Mock PUT to return a server error
    mockApi.on('PUT', '/api/profile/me', {
      status: 500,
      json: { message: 'Internal Server Error' },
    });

    await profilePage.goto();
    await profilePage.updateProfile({ displayName: 'Test' });

    // Verify error feedback
    await expect(profilePage.errorMessage).toHaveText('Internal Server Error');
    await expect(profilePage.successMessage).not.toBeVisible();
  });
});