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

  handleConnection(client: Socket) {
    const user: User | undefined = client['user'];
    if (user) {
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
    await this.chatService.createMessage(
      user.id,
      payload.receiverId,
      payload.message,
    );

    // Broadcast the message to other clients in the room.
    // The sender's own client will handle displaying their sent message.
    client.to(payload.room).emit('receiveMessage', {
      senderId: user.id,
      message: payload.message,
      room: payload.room,
      // The receiverId is not broadcast to prevent leaking info to others in the room
    });

    this.logger.log(
      `Message from ${user.email} to ${payload.receiverId} in room ${payload.room}`,
    );
  }
}