import { test, expect } from '../../fixtures/test';

test.describe('API Profile Management', () => {
  const user = {
    email: `test-user-profile-${Date.now()}@example.com`,
    password: 'password123',
  };
  let authToken = '';

  // Use test.beforeAll to setup a user and token for all tests in this file
  test.beforeAll(async ({ api }) => {
    // Register a new user
    const regResponse = await api.post('/api/register', { data: user });
    expect(regResponse.ok(), 'User registration should be successful').toBeTruthy();

    // Log in to get an auth token
    const loginResponse = await api.post('/api/login', { data: user });
    expect(loginResponse.ok(), 'User login should be successful').toBeTruthy();
    const { access_token } = await loginResponse.json();
    authToken = access_token;
    expect(authToken).toBeTruthy();
  });

  test.describe('Unauthenticated Access', () => {
    test('GET /api/profile/me should return 401', async ({ api }) => {
      const response = await api.get('/api/profile/me');
      expect(response.status()).toBe(401);
    });

    test('PUT /api/profile/me should return 401', async ({ api }) => {
      const response = await api.put('/api/profile/me', {
        data: { display_name: 'Test' },
      });
      expect(response.status()).toBe(401);
    });
  });

  test.describe('Authenticated Access', () => {
    test('GET /api/profile/me should return 404 when profile does not exist yet', async ({ api }) => {
      const response = await api.get('/api/profile/me', {
        headers: {
          Authorization: `Bearer ${authToken}`,
        },
      });
      expect(response.status()).toBe(404);
      const body = await response.json();
      expect(body.message).toBe('Profile not found');
    });

    const profileData = {
      display_name: 'Test User Profile',
      bio: 'A bio for the test user.',
      interests: ['coding', 'testing', 'automation'],
      work: 'Senior Software Engineer',
    };

    test('PUT /api/profile/me should create a new profile', async ({ api }) => {
      const response = await api.put('/api/profile/me', {
        headers: {
          Authorization: `Bearer ${authToken}`,
        },
        data: profileData,
      });

      expect(response.status()).toBe(200);
      const body = await response.json();
      expect(body).toMatchObject(profileData);
      expect(body.id).toBeDefined();
      expect(body.created_at).toBeDefined();
      expect(body.updated_at).toBeDefined();
    });

    test('GET /api/profile/me should retrieve the created profile', async ({ api }) => {
      const response = await api.get('/api/profile/me', {
        headers: {
          Authorization: `Bearer ${authToken}`,
        },
      });
      expect(response.status()).toBe(200);
      const body = await response.json();
      expect(body).toMatchObject(profileData);
    });

    const updatedProfileData = {
      display_name: 'Updated Test User',
      bio: 'This bio has been updated.',
    };

    test('PUT /api/profile/me should update an existing profile', async ({ api }) => {
      const response = await api.put('/api/profile/me', {
        headers: {
          Authorization: `Bearer ${authToken}`,
        },
        data: updatedProfileData,
      });

      expect(response.status()).toBe(200);
      const body = await response.json();
      expect(body.display_name).toBe(updatedProfileData.display_name);
      expect(body.bio).toBe(updatedProfileData.bio);
      // Check that other fields are preserved
      expect(body.interests).toEqual(profileData.interests);
      expect(body.work).toBe(profileData.work);
    });

    test('PUT /api/profile/me should reject invalid data', async ({ api }) => {
        const invalidData = {
            interests: 'this is not an array',
        };

        const response = await api.put('/api/profile/me', {
            headers: {
              Authorization: `Bearer ${authToken}`,
            },
            data: invalidData,
          });

        expect(response.status()).toBe(400);
        const body = await response.json();
        expect(body.message).toContain('interests must be an array');
    });
  });
});