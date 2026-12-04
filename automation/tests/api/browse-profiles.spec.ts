import { test, expect } from '../../fixtures/test';

test.describe('API Browse Employee Profiles', () => {
  // Test data
  const user1 = {
    email: `test-user-browse-1-${Date.now()}@example.com`,
    password: 'password123',
  };
  const profile1Data = {
    display_name: 'Browser User One',
    bio: 'Bio for user one.',
    interests: ['browsing', 'testing'],
    work: 'QA Engineer',
  };

  const user2 = {
    email: `test-user-browse-2-${Date.now()}@example.com`,
    password: 'password456',
  };
  const profile2Data = {
    display_name: 'Browser User Two',
    bio: 'Bio for user two.',
    interests: ['api', 'development'],
    work: 'Backend Developer',
  };

  let authToken = '';
  let user1Id = '';
  let user2Id = '';

  test.beforeAll(async ({ api }) => {
    // Register user 1
    const reg1Response = await api.post('/api/register', { data: user1 });
    expect(reg1Response.ok(), 'User 1 registration should be successful').toBeTruthy();
    const reg1Body = await reg1Response.json();
    user1Id = reg1Body.id;

    // Register user 2
    const reg2Response = await api.post('/api/register', { data: user2 });
    expect(reg2Response.ok(), 'User 2 registration should be successful').toBeTruthy();
    const reg2Body = await reg2Response.json();
    user2Id = reg2Body.id;

    // Log in as user 1 to get a token and create their profile
    const loginResponse = await api.post('/api/login', { data: user1 });
    expect(loginResponse.ok(), 'User 1 login should be successful').toBeTruthy();
    const { access_token } = await loginResponse.json();
    authToken = access_token;
    expect(authToken).toBeTruthy();

    // Create profile for user 1
    const profile1Response = await api.put('/api/profile/me', {
      headers: { Authorization: `Bearer ${authToken}` },
      data: profile1Data,
    });
    expect(profile1Response.ok(), 'Profile 1 creation should be successful').toBeTruthy();

    // Log in as user 2 to create their profile
    const login2Response = await api.post('/api/login', { data: user2 });
    expect(login2Response.ok(), 'User 2 login should be successful').toBeTruthy();
    const { access_token: token2 } = await login2Response.json();
    
    // Create profile for user 2
    const profile2Response = await api.put('/api/profile/me', {
        headers: { Authorization: `Bearer ${token2}` },
        data: profile2Data,
    });
    expect(profile2Response.ok(), 'Profile 2 creation should be successful').toBeTruthy();
  });

  test.describe('Unauthenticated Access', () => {
    test('GET /api/profiles should return 401', async ({ api }) => {
      const response = await api.get('/api/profiles');
      expect(response.status()).toBe(401);
    });

    test('GET /api/profiles/:userId should return 401', async ({ api }) => {
      const response = await api.get(`/api/profiles/${user1Id}`);
      expect(response.status()).toBe(401);
    });
  });

  test.describe('Authenticated Access', () => {
    test('GET /api/profiles should return a list of all public profiles', async ({ api }) => {
      const response = await api.get('/api/profiles', {
        headers: { Authorization: `Bearer ${authToken}` },
      });

      expect(response.status()).toBe(200);
      const profiles = await response.json();
      expect(Array.isArray(profiles)).toBe(true);
      expect(profiles.length).toBeGreaterThanOrEqual(2);

      const profile1 = profiles.find(p => p.user_id === user1Id);
      const profile2 = profiles.find(p => p.user_id === user2Id);

      expect(profile1).toBeDefined();
      expect(profile2).toBeDefined();

      // Check structure of profile 1
      expect(profile1).toEqual({
        user_id: user1Id,
        ...profile1Data
      });
      // Ensure no sensitive data is present
      expect(profile1.id).toBeUndefined();
      expect(profile1.createdAt).toBeUndefined();

      // Check structure of profile 2
      expect(profile2).toEqual({
        user_id: user2Id,
        ...profile2Data
      });
    });

    test('GET /api/profiles/:userId should return a specific public profile', async ({ api }) => {
      const response = await api.get(`/api/profiles/${user2Id}`, {
        headers: { Authorization: `Bearer ${authToken}` },
      });

      expect(response.status()).toBe(200);
      const profile = await response.json();
      
      expect(profile).toEqual({
        user_id: user2Id,
        ...profile2Data
      });
      // Ensure no sensitive data is present
      expect(profile.id).toBeUndefined();
    });

    test('GET /api/profiles/:userId should return 404 for a non-existent user ID', async ({ api }) => {
        const nonExistentUserId = '00000000-0000-0000-0000-000000000000';
        const response = await api.get(`/api/profiles/${nonExistentUserId}`, {
            headers: { Authorization: `Bearer ${authToken}` },
        });
        expect(response.status()).toBe(404);
        const body = await response.json();
        expect(body.message).toBe('Profile not found');
    });

    test('GET /api/profiles/:userId should return 400 for an invalid user ID format', async ({ api }) => {
        const invalidUserId = 'not-a-uuid';
        const response = await api.get(`/api/profiles/${invalidUserId}`, {
            headers: { Authorization: `Bearer ${authToken}` },
        });
        expect(response.status()).toBe(400);
    });
  });
});