import {
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Request,
  UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { ChatService } from './chat.service';
import { MessageDto } from './dto/message.dto';

@UseGuards(JwtAuthGuard)
@Controller('chats')
export class ChatController {
  constructor(private readonly chatService: ChatService) {}

  @Get(':userId')
  async getChatHistory(
    @Request() req,
    @Param('userId', new ParseUUIDPipe()) userId: string,
  ): Promise<MessageDto[]> {
    const authenticatedUserId = req.user.id;
    return this.chatService.getChatHistory(authenticatedUserId, userId);
  }
}