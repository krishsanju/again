import { test, expect, env } from '../../fixtures/test';
import { io, Socket } from 'socket.io-client';

// Helper to create a promise that resolves with the next event data
const waitForEvent = <T>(socket: Socket, event: string): Promise<T> => {
  return new Promise((resolve) => {
    socket.once(event, (data) => resolve(data));
  });
};

test.describe('API Chat WebSockets', () => {
  const user1 = {
    email: `test-chat-user1-${Date.now()}@example.com`,
    password: 'password123',
  };
  const user2 = {
    email: `test-chat-user2-${Date.now()}@example.com`,
    password: 'password456',
  };

  let token1: string;
  let token2: string;
  let user1Id: string;
  let user2Id: string;

  let socket1: Socket;
  let socket2: Socket;

  test.beforeAll(async ({ api }) => {
    // Register and login user 1
    const reg1Res = await api.post('/api/register', { data: user1 });
    expect(reg1Res.ok()).toBe(true);
    const reg1Body = await reg1Res.json();
    user1Id = reg1Body.id;
    const login1Res = await api.post('/api/login', { data: user1 });
    expect(login1Res.ok()).toBe(true);
    token1 = (await login1Res.json()).access_token;

    // Register and login user 2
    const reg2Res = await api.post('/api/register', { data: user2 });
    expect(reg2Res.ok()).toBe(true);
    const reg2Body = await reg2Res.json();
    user2Id = reg2Body.id;
    const login2Res = await api.post('/api/login', { data: user2 });
    expect(login2Res.ok()).toBe(true);
    token2 = (await login2Res.json()).access_token;
  });

  test.afterEach(() => {
    // Disconnect sockets after each test
    if (socket1?.connected) socket1.disconnect();
    if (socket2?.connected) socket2.disconnect();
  });

  test('should reject connection without a token', async () => {
    const connectPromise = new Promise((resolve, reject) => {
      const socket = io(env.apiURL, {
        autoConnect: false,
        reconnection: false,
      });
      socket.on('connect_error', (err) => reject(err));
      socket.connect();
    });

    await expect(connectPromise).rejects.toThrow('Unauthorized: No token provided');
  });

  test('should reject connection with an invalid token', async () => {
    const connectPromise = new Promise((resolve, reject) => {
      const socket = io(env.apiURL, {
        autoConnect: false,
        reconnection: false,
        auth: { token: 'invalid-token' },
      });
      socket.on('connect_error', (err) => reject(err));
      socket.connect();
    });

    await expect(connectPromise).rejects.toThrow(/Unauthorized: jwt malformed|Unauthorized: invalid signature/);
  });

  test('should allow a user to connect with a valid token', async () => {
    const connectPromise = new Promise<void>((resolve) => {
      socket1 = io(env.apiURL, {
        auth: { token: token1 },
        reconnection: false,
      });
      socket1.on('connect', resolve);
    });

    await expect(connectPromise).resolves.toBeUndefined();
    expect(socket1.connected).toBe(true);
  });

  test('should allow a user to join a room and receive confirmation', async () => {
    socket1 = io(env.apiURL, { auth: { token: token1 }, reconnection: false });
    await waitForEvent(socket1, 'connect');

    const room = 'test-room-1';
    const joinPromise = waitForEvent<{ room: string }>(socket1, 'joinedRoom');
    socket1.emit('joinRoom', { room });

    const confirmation = await joinPromise;
    expect(confirmation.room).toBe(room);
  });

  test('should broadcast messages to other users in the same room', async () => {
    const room = `chat-room-${Date.now()}`;
    const message = 'Hello from user 1!';

    // Connect user 1
    socket1 = io(env.apiURL, { auth: { token: token1 }, reconnection: false });
    await waitForEvent(socket1, 'connect');

    // Connect user 2
    socket2 = io(env.apiURL, { auth: { token: token2 }, reconnection: false });
    await waitForEvent(socket2, 'connect');

    // Both users join the same room
    socket1.emit('joinRoom', { room });
    await waitForEvent(socket1, 'joinedRoom');
    socket2.emit('joinRoom', { room });
    await waitForEvent(socket2, 'joinedRoom');

    // User 2 listens for a message
    const messagePromise = waitForEvent<{ senderId: string; message: string; room: string }>(socket2, 'receiveMessage');

    // User 1 sends a message
    socket1.emit('sendMessage', { room, message, receiverId: user2Id });

    // Assert that user 2 received the message from user 1
    const received = await messagePromise;
    expect(received.senderId).toBe(user1Id);
    expect(received.message).toBe(message);
    expect(received.room).toBe(room);
  });
});