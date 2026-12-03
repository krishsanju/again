import { test, expect } from '../../fixtures/test';

test.describe('DATE-2: Monorepo Scaffolding', () => {
  test('The scaffolded backend should respond to a GET request at the root', async ({ api }) => {
    // This test assumes the API server (from /backend) is running and accessible via the `api` fixture's baseURL.
    // The scaffolded NestJS app returns a plain text string.
    const response = await api.get('/');

    expect(response.ok()).toBe(true);

    const text = await response.text();
    expect(text).toBe('Hello World!');
  });
});
