import { CanActivate, ExecutionContext, Injectable, Logger } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { WsException } from '@nestjs/websockets';
import { Socket } from 'socket.io';
import { UsersService } from '../users/users.service';

@Injectable()
export class WsAuthGuard implements CanActivate {
  private readonly logger = new Logger(WsAuthGuard.name);

  constructor(
    private readonly jwtService: JwtService,
    private readonly usersService: UsersService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const client: Socket = context.switchToWs().getClient<Socket>();
    try {
      await this.authenticateClient(client);
      return true;
    } catch (error) {
      throw new WsException(
        error instanceof Error ? error.message : 'Unauthorized',
      );
    }
  }

  /**
   * Verifies the Socket.IO handshake JWT and attaches the authenticated user to the socket.
   */
  async authenticateClient(client: Socket): Promise<void> {
    const token = client.handshake.auth?.token;

    if (!token) {
      this.logger.warn('No token provided');
      throw new Error('Unauthorized: No token provided');
    }

    try {
      const payload = await this.jwtService.verifyAsync(token);
      const user = await this.usersService.findByEmail(payload.email);

      if (!user) {
        throw new Error('Unauthorized: User not found');
      }

      // Attach user to the socket object for later use
      client['user'] = user;
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Authentication failed';
      if (message.startsWith('Unauthorized:')) {
        this.logger.error(message);
        throw error instanceof Error ? error : new Error(message);
      }
      this.logger.error(`Authentication error: ${message}`);
      throw new Error(`Unauthorized: ${message}`);
    }
  }
}