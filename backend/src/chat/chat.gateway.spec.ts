import { Socket } from 'socket.io';
import { ChatGateway } from './chat.gateway';
import { ChatService } from './chat.service';
import { WsAuthGuard } from './ws-auth.guard';
import { User } from '../users/user.entity';

describe('ChatGateway', () => {
  let gateway: ChatGateway;
  let chatService: jest.Mocked<ChatService>;
  let wsAuthGuard: jest.Mocked<WsAuthGuard>;
  let emitMock: jest.Mock;
  let exceptMock: jest.Mock;
  let toMock: jest.Mock;

  beforeEach(() => {
    chatService = {
      createMessage: jest.fn(),
      getChatHistory: jest.fn(),
    } as unknown as jest.Mocked<ChatService>;

    wsAuthGuard = {
      authenticateClient: jest.fn(),
      canActivate: jest.fn(),
    } as unknown as jest.Mocked<WsAuthGuard>;

    gateway = new ChatGateway(chatService, wsAuthGuard);

    emitMock = jest.fn();
    exceptMock = jest.fn().mockReturnValue({ emit: emitMock });
    toMock = jest.fn();
    const chain = {
      to: toMock,
      except: exceptMock,
      emit: emitMock,
    };
    toMock.mockReturnValue(chain);

    gateway.server = {
      to: toMock,
      use: jest.fn(),
    } as unknown as ChatGateway['server'];
  });

  it('joins the authenticated user personal room on connection', () => {
    const join = jest.fn();
    const client = {
      id: 'socket-1',
      join,
      user: { id: 'user-1', email: 'a@example.com' } as User,
    } as unknown as Socket;

    gateway.handleConnection(client);

    expect(join).toHaveBeenCalledWith('user:user-1');
  });

  it('persists and broadcasts messages to both conversation room and receiver user room', async () => {
    const createdAt = new Date('2026-12-04T05:00:00.000Z');
    chatService.createMessage.mockResolvedValue({
      id: 'msg-1',
      sender_id: 'user-1',
      receiver_id: 'user-2',
      content: 'ciphertext',
      createdAt,
    } as never);

    const client = {
      id: 'socket-1',
      user: { id: 'user-1', email: 'a@example.com' } as User,
    } as unknown as Socket;

    await gateway.handleMessage(client, {
      room: 'user-1--user-2',
      receiverId: 'user-2',
      message: 'ciphertext',
    });

    expect(chatService.createMessage).toHaveBeenCalledWith(
      'user-1',
      'user-2',
      'ciphertext',
    );
    expect(toMock).toHaveBeenNthCalledWith(1, 'user-1--user-2');
    expect(toMock).toHaveBeenNthCalledWith(2, 'user:user-2');
    expect(exceptMock).toHaveBeenCalledWith('socket-1');
    expect(emitMock).toHaveBeenCalledWith('receiveMessage', {
      id: 'msg-1',
      senderId: 'user-1',
      message: 'ciphertext',
      room: 'user-1--user-2',
      createdAt,
    });
  });
});
