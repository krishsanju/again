import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ChatGateway } from './chat.gateway';
import { AuthModule } from '../auth/auth.module';
import { UsersModule } from '../users/users.module';
import { Message } from './message.entity';
import { ChatService } from './chat.service';
import { ChatController } from './chat.controller';
import { WsAuthGuard } from './ws-auth.guard';

@Module({
  imports: [TypeOrmModule.forFeature([Message]), AuthModule, UsersModule],
  providers: [ChatGateway, ChatService, WsAuthGuard],
  controllers: [ChatController],
})
export class ChatModule {}