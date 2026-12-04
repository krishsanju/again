import { test, expect, env } from '../../fixtures/test';
import { io, Socket } from 'socket.io-client';

// Helper to create a promise that resolves with the next event data
const waitForEvent = <T>(socket: Socket, event: string): Promise<T> => {
  return new Promise((resolve) => {
    socket.once(event, (data) => resolve(data));
  });
};

test.describe('API Chat Persistence and Retrieval', () => {
  const user1 = { email: `chat-persist-1-${Date.now()}@example.com`, password: 'password123' };
  const user2 = { email: `chat-persist-2-${Date.now()}@example.com`, password: 'password456' };
  const user3 = { email: `chat-persist-3-${Date.now()}@example.com`, password: 'password789' };

  let token1: string;
  let token2: string;
  let user1Id: string;
  let user2Id: string;
  let user3Id: string;

  test.beforeAll(async ({ api }) => {
    // Register and login all users
    [ 
      { user: user1, set: (t, id) => { token1 = t; user1Id = id; } },
      { user: user2, set: (t, id) => { token2 = t; user2Id = id; } },
      { user: user3, set: (t, id) => { user3Id = id; } },
    ].forEach(async (item) => {
      const regRes = await api.post('/api/register', { data: item.user });
      expect(regRes.ok()).toBe(true);
      const regBody = await regRes.json();
      const loginRes = await api.post('/api/login', { data: item.user });
      expect(loginRes.ok()).toBe(true);
      const { access_token } = await loginRes.json();
      item.set(access_token, regBody.id);
    });
    
    // Wait for all registrations/logins to complete
    await new Promise(resolve => setTimeout(resolve, 500));
  });

  test('should persist sent messages and allow retrieval via API', async ({ api }) => {
    const messageContent = `A test message from ${user1.email} to ${user2.email}`;
    const room = `chat-${user1Id}-${user2Id}`;

    // Connect as user1 and send a message
    const socket1 = io(env.apiURL, { auth: { token: token1 }, reconnection: false });
    await waitForEvent(socket1, 'connect');
    socket1.emit('sendMessage', { room, receiverId: user2Id, message: messageContent });
    // Give a moment for the message to be processed and saved
    await new Promise(resolve => setTimeout(resolve, 200));
    socket1.disconnect();

    // Retrieve chat history as user1
    const response = await api.get(`/api/chats/${user2Id}`, {
      headers: { Authorization: `Bearer ${token1}` },
    });

    expect(response.status()).toBe(200);
    const history = await response.json();
    
    expect(Array.isArray(history)).toBe(true);
    const sentMessage = history.find(m => m.content === messageContent);
    expect(sentMessage).toBeDefined();
    expect(sentMessage).toMatchObject({
      senderId: user1Id,
      receiverId: user2Id,
      content: messageContent,
    });
    expect(sentMessage.id).toBeDefined();
    expect(sentMessage.createdAt).toBeDefined();
  });

  test('should return chat history in chronological order', async ({ api }) => {
    const room = `chat-ordered-${user1Id}-${user2Id}`;
    const msg1 = 'First message';
    const msg2 = 'Second message';
    const msg3 = 'Third message';

    // Send messages from both users
    const socket1 = io(env.apiURL, { auth: { token: token1 }, reconnection: false });
    await waitForEvent(socket1, 'connect');
    socket1.emit('sendMessage', { room, receiverId: user2Id, message: msg1 });
    await new Promise(resolve => setTimeout(resolve, 50));
    
    const socket2 = io(env.apiURL, { auth: { token: token2 }, reconnection: false });
    await waitForEvent(socket2, 'connect');
    socket2.emit('sendMessage', { room, receiverId: user1Id, message: msg2 });
    await new Promise(resolve => setTimeout(resolve, 50));

    socket1.emit('sendMessage', { room, receiverId: user2Id, message: msg3 });
    await new Promise(resolve => setTimeout(resolve, 200));
    socket1.disconnect();
    socket2.disconnect();

    // Retrieve history
    const response = await api.get(`/api/chats/${user2Id}`, {
      headers: { Authorization: `Bearer ${token1}` },
    });
    expect(response.ok()).toBe(true);
    const history = await response.json();

    const relevantHistory = history.filter(m => [msg1, msg2, msg3].includes(m.content));
    expect(relevantHistory.length).toBe(3);
    expect(relevantHistory[0].content).toBe(msg1);
    expect(relevantHistory[1].content).toBe(msg2);
    expect(relevantHistory[2].content).toBe(msg3);
    expect(new Date(relevantHistory[0].createdAt).getTime()).toBeLessThan(new Date(relevantHistory[1].createdAt).getTime());
    expect(new Date(relevantHistory[1].createdAt).getTime()).toBeLessThan(new Date(relevantHistory[2].createdAt).getTime());
  });

  test('should return 401 for unauthenticated history requests', async ({ api }) => {
    const response = await api.get(`/api/chats/${user2Id}`);
    expect(response.status()).toBe(401);
  });

  test('should return an empty array for a conversation with no messages', async ({ api }) => {
    const response = await api.get(`/api/chats/${user3Id}`, {
      headers: { Authorization: `Bearer ${token1}` },
    });
    expect(response.status()).toBe(200);
    const history = await response.json();
    expect(history).toEqual([]);
  });
});