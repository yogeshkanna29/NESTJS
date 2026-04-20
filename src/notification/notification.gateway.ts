import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  ConnectedSocket,
  MessageBody,
  OnGatewayConnection,
} from '@nestjs/websockets';

import { Server, Socket } from 'socket.io';
import { NotificationService } from './notification.service';
import { Inject, forwardRef } from '@nestjs/common';

@WebSocketGateway(5001, {
  cors: {
    origin: '*',
  },
})
export class NotificationGateway implements OnGatewayConnection {
  constructor(
    @Inject(forwardRef(() => NotificationService))
    private readonly notificationService: NotificationService,
  ) {}

  @WebSocketServer()
  server: Server;

  handleConnection(client: Socket) {
    console.log('Client connected:', client.id);
  }

  @SubscribeMessage('join')
  handleJoinRoom(
    @MessageBody() userId: string,
    @ConnectedSocket() client: Socket,
  ) {
    void client.join(`user_${userId}`);
  }

  sendNotification(userId: number, payload: any) {
    this.server.to(`user_${userId}`).emit('notification', payload);
  }

  // sendBroadcast(payload: { message: string; title: string }) {
  //   this.server.emit('notification', {
  //     title: payload.title,
  //     message: payload.message,
  //   });
  // }

  sendBroadcast(payload: { message: string; title: string }) {
    this.server.emit('notification', payload);
  }

  // SAY HI NOTIFICATION
  @SubscribeMessage('sendNotification')
  handleSendNotification(
    @MessageBody() payload: { message: string; title: string },
    @ConnectedSocket() client: Socket,
  ) {
    // send to others (exclude sender)
    client.broadcast.emit('notification', payload);
  }

  @SubscribeMessage('sendBulkEmail')
  async handleBulkEmail(
    @MessageBody() data: { emails: string[]; userId: number },
    @ConnectedSocket() client: Socket,
  ) {
    try {
      const result = await this.notificationService.createBulkEmail(
        data.emails,
        data.userId,
      );

      client.emit('notification', {
        message: `Queued ${result.count} emails`,
      });
    } catch (error) {
      client.emit('notification', {
        message: 'Bulk email queueing failed',
        error: error instanceof Error ? error.message : 'Unknown error',
      });
    }
  }
}
