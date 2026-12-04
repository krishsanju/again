import { test, expect } from '../../fixtures/test';

test.describe('API E2EE Public Key Management', () => {
  const user = {
    email: `test-e2ee-user-${Date.now()}@example.com`,
    password: 'password123',
  };
  let authToken = '';
  let userId = '';
  const publicKey = `{"kty":"EC","crv":"P-384","x":"...","y":"...","ext":true}`;

  test.beforeAll(async ({ api }) => {
    // Register a new user
    const regResponse = await api.post('/api/register', { data: user });
    expect(regResponse.ok(), 'User registration should be successful').toBeTruthy();
    const regBody = await regResponse.json();
    userId = regBody.id;

    // Log in to get an auth token
    const loginResponse = await api.post('/api/login', { data: user });
    expect(loginResponse.ok(), 'User login should be successful').toBeTruthy();
    const { access_token } = await loginResponse.json();
    authToken = access_token;
    expect(authToken).toBeTruthy();
  });

  test('PUT /api/profile/me should allow uploading a public key', async ({ api }) => {
    const profileData = {
      display_name: 'E2EE Tester',
      public_key: publicKey,
    };

    const response = await api.put('/api/profile/me', {
      headers: { Authorization: `Bearer ${authToken}` },
      data: profileData,
    });

    expect(response.status()).toBe(200);
    const body = await response.json();
    expect(body.display_name).toBe(profileData.display_name);
    expect(body.public_key).toBe(publicKey);
  });

  test('GET /api/profile/me should retrieve the uploaded public key', async ({ api }) => {
    const response = await api.get('/api/profile/me', {
      headers: { Authorization: `Bearer ${authToken}` },
    });
    expect(response.status()).toBe(200);
    const body = await response.json();
    expect(body.public_key).toBe(publicKey);
  });

  test('GET /api/profiles/:userId should include the public key', async ({ api }) => {
    const response = await api.get(`/api/profiles/${userId}`, {
      headers: { Authorization: `Bearer ${authToken}` },
    });
    expect(response.status()).toBe(200);
    const body = await response.json();
    expect(body.user_id).toBe(userId);
    expect(body.public_key).toBe(publicKey);
  });

  test('PUT /api/profile/me should allow updating the public key', async ({ api }) => {
    const updatedPublicKey = `{"kty":"EC","crv":"P-384","x":"...new...","y":"...new...","ext":true}`;
    const profileData = {
      public_key: updatedPublicKey,
    };

    const response = await api.put('/api/profile/me', {
      headers: { Authorization: `Bearer ${authToken}` },
      data: profileData,
    });

    expect(response.status()).toBe(200);
    const body = await response.json();
    expect(body.public_key).toBe(updatedPublicKey);

    // Verify it was persisted
    const getResponse = await api.get('/api/profile/me', {
        headers: { Authorization: `Bearer ${authToken}` },
    });
    const getBody = await getResponse.json();
    expect(getBody.public_key).toBe(updatedPublicKey);
  });
});