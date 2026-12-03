import { test, expect } from '../../fixtures/test';

test.describe('Scaffolding', () => {
  test('should return a welcome message from the backend', async ({ api }) => {
    const response = await api.get('/api');

    expect(response.ok()).toBe(true);
    expect(await response.json()).toEqual({ message: 'Hello from the backend!' });
  });
});
