import {
  WebSocketGateway,
  SubscribeMessage,
  MessageBody,
  WebSocketServer,
  ConnectedSocket,
  OnGatewayConnection,
  OnGatewayDisconnect,
  OnGatewayInit,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { Logger, UseGuards, ValidationPipe } from '@nestjs/common';
import { WsAuthGuard } from './ws-auth.guard';
import { JoinRoomDto } from './dto/join-room.dto';
import { SendMessageDto } from './dto/send-message.dto';
import { User } from '../users/user.entity';
import { ChatService } from './chat.service';

@UseGuards(WsAuthGuard)
@WebSocketGateway({
  cors: {
    origin: '*', // In a real app, restrict this to the frontend URL
  },
})
export class ChatGateway
  implements OnGatewayInit, OnGatewayConnection, OnGatewayDisconnect
{
  @WebSocketServer()
  server: Server;

  private readonly logger = new Logger(ChatGateway.name);

  constructor(
    private readonly chatService: ChatService,
    private readonly wsAuthGuard: WsAuthGuard,
  ) {}

  afterInit(server: Server) {
    server.use(async (client: Socket, next) => {
      try {
        await this.wsAuthGuard.authenticateClient(client);
        next();
      } catch (error) {
        next(error instanceof Error ? error : new Error('Unauthorized'));
      }
    });
  }

  private getUserRoom(userId: string): string {
    return `user:${userId}`;
  }

  handleConnection(client: Socket) {
    const user: User | undefined = client['user'];
    if (user) {
      client.join(this.getUserRoom(user.id));
      this.logger.log(`Client connected: ${client.id} (User: ${user.email})`);
    } else {
      this.logger.log(`Client connected: ${client.id}`);
    }
  }

  handleDisconnect(client: Socket) {
    const user: User = client['user'];
    if (user) {
      this.logger.log(`Client disconnected: ${client.id} (User: ${user.email})`);
    } else {
      this.logger.log(`Client disconnected: ${client.id}`);
    }
  }

  @SubscribeMessage('joinRoom')
  handleJoinRoom(
    @ConnectedSocket() client: Socket,
    @MessageBody(new ValidationPipe()) payload: JoinRoomDto,
  ): void {
    client.join(payload.room);
    this.logger.log(`Client ${client.id} joined room: ${payload.room}`);
    // Optionally, send a confirmation back to the client
    client.emit('joinedRoom', { room: payload.room });
  }

  @SubscribeMessage('sendMessage')
  async handleMessage(
    @ConnectedSocket() client: Socket,
    @MessageBody(new ValidationPipe()) payload: SendMessageDto,
  ): Promise<void> {
    const user: User = client['user'];

    // Persist the encrypted message to the database
    const savedMessage = await this.chatService.createMessage(
      user.id,
      payload.receiverId,
      payload.message,
    );

    // Broadcast to both the conversation room and the receiver's personal room
    // (Socket.IO deduplicates sockets present in both rooms) while excluding the sender.
    this.server
      .to(payload.room)
      .to(this.getUserRoom(payload.receiverId))
      .except(client.id)
      .emit('receiveMessage', {
        id: savedMessage.id,
        senderId: user.id,
        message: payload.message,
        room: payload.room,
        createdAt: savedMessage.createdAt,
        // The receiverId is not broadcast to prevent leaking info to others in the room
      });

    this.logger.log(
      `Message from ${user.email} to ${payload.receiverId} in room ${payload.room}`,
    );
  }
}