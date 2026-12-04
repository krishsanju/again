import { test, expect } from '../../fixtures/test';

test.describe('Authentication API', () => {
  test.describe('POST /api/register', () => {
    test('should reject registration with a password shorter than 8 characters', async ({ api }) => {
      const response = await api.post('/api/register', {
        data: {
          email: `test-${Date.now()}@example.com`,
          password: 'short',
        },
      });
      expect(response.status()).toBe(400);
      const body = await response.json();
      expect(body.message).toContain('Password must be at least 8 characters long');
    });

    test('should reject registration with an invalid email', async ({ api }) => {
      const response = await api.post('/api/register', {
        data: {
          email: 'not-a-valid-email',
          password: 'valid-password-123',
        },
      });
      expect(response.status()).toBe(400);
      const body = await response.json();
      expect(body.message).toContain('email must be an email');
    });

    test('should reject registration with a missing password', async ({ api }) => {
      const response = await api.post('/api/register', {
        data: {
          email: `test-${Date.now()}@example.com`,
          password: '',
        },
      });
      expect(response.status()).toBe(400);
      const body = await response.json();
      expect(body.message).toContain('Password must be at least 8 characters long');
    });
  });

  test.describe('POST /api/login', () => {
    test('should reject login for a non-existent user', async ({ api }) => {
      const response = await api.post('/api/login', {
        data: {
          email: `non-existent-user-${Date.now()}@example.com`,
          password: 'any-password',
        },
      });
      expect(response.status()).toBe(401);
      const body = await response.json();
      expect(body.message).toBe('Invalid credentials');
    });

    test('should reject login with an invalid email format', async ({ api }) => {
      const response = await api.post('/api/login', {
        data: {
          email: 'invalid-email',
          password: 'any-password',
        },
      });
      expect(response.status()).toBe(400);
      const body = await response.json();
      expect(body.message).toContain('email must be an email');
    });
  });
});
