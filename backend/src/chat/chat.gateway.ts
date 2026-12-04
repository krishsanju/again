import {
  WebSocketGateway,
  SubscribeMessage,
  MessageBody,
  WebSocketServer,
  ConnectedSocket,
  OnGatewayConnection,
  OnGatewayDisconnect,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { Logger, UseGuards, ValidationPipe } from '@nestjs/common';
import { WsAuthGuard } from './ws-auth.guard';
import { JoinRoomDto } from './dto/join-room.dto';
import { SendMessageDto } from './dto/send-message.dto';
import { User } from '../users/user.entity';

@UseGuards(WsAuthGuard)
@WebSocketGateway({
  cors: {
    origin: '*', // In a real app, restrict this to the frontend URL
  },
})
export class ChatGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server: Server;

  private readonly logger = new Logger(ChatGateway.name);

  handleConnection(client: Socket) {
    const user: User = client['user'];
    this.logger.log(`Client connected: ${client.id} (User: ${user.email})`);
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
  handleMessage(
    @ConnectedSocket() client: Socket,
    @MessageBody(new ValidationPipe()) payload: SendMessageDto,
  ): void {
    const user: User = client['user'];

    // TODO: Persist the encrypted message to the database (as per DATE-18)

    // Broadcast the message to other clients in the room.
    // The sender's own client will handle displaying their sent message.
    client.to(payload.room).emit('receiveMessage', {
      senderId: user.id,
      message: payload.message,
      room: payload.room,
    });

    this.logger.log(
      `Message from ${user.email} to room ${payload.room}`,
    );
  }
}