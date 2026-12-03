import { test, expect } from '../../fixtures/test';

test.describe('DATE-2: Monorepo Scaffolding', () => {
  test('should return a welcome message from the /api endpoint', async ({ api }) => {
    const response = await api.get('/api');

    expect(response.status()).toBe(200);
    await expect(response.json()).resolves.toEqual({ message: 'Hello from the backend!' });
  });
});
