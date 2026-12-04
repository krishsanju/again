import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';
import { Message } from './message.entity';
import { MessageDto } from './dto/message.dto';

@Injectable()
export class ChatService {
  constructor(
    @InjectRepository(Message)
    private readonly messageRepository: Repository<Message>,
  ) {}

  async createMessage(
    senderId: string,
    receiverId: string,
    content: string,
  ): Promise<Message> {
    const newMessage = this.messageRepository.create({
      sender_id: senderId,
      receiver_id: receiverId,
      content,
    });
    return this.messageRepository.save(newMessage);
  }

  async getChatHistory(
    user1Id: string,
    user2Id: string,
  ): Promise<MessageDto[]> {
    const messages = await this.messageRepository.find({
      where: [
        { sender_id: user1Id, receiver_id: user2Id },
        { sender_id: user2Id, receiver_id: user1Id },
      ],
      order: {
        createdAt: 'ASC',
      },
    });

    return messages.map((message) => ({
      id: message.id,
      senderId: message.sender_id,
      receiverId: message.receiver_id,
      content: message.content,
      createdAt: message.createdAt,
    }));
  }
}