import { Injectable, Inject, forwardRef } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { NotificationGateway } from './notification.gateway';
import { notifications } from '@prisma/client';
import { CreateNotificationDto } from './dto/create-notification.dto/create-notification.dto';
import { EmailService } from 'src/email/email.service';
import { EMAIL_STATUS } from 'src/email/email.types';

@Injectable()
export class NotificationService {
  constructor(
    private prisma: PrismaService,
    @Inject(forwardRef(() => NotificationGateway))
    private gateway: NotificationGateway,
    private readonly emailService: EmailService,
  ) {}

  // CREATE NOTIFICATION
  async createNotification(dto: CreateNotificationDto): Promise<notifications> {
    if (!dto.userId) {
      throw new Error('userId is required');
    }

    // 1. Create master notification
    const notification = await this.prisma.notifications.create({
      data: {
        type: dto.type,
        title: dto.title,
        message: dto.message,
        data: dto.data ?? {},
      },
    });

    // 2. Create recipient
    await this.prisma.notification_recipients.create({
      data: {
        notification_id: notification.id,
        user_id: dto.userId,
        channel: 'socket',
        status: 'sent',
        delivered_at: new Date(),
      },
    });

    // 3. Emit socket event
    this.gateway.sendNotification(dto.userId, notification);

    return notification;
  }

  // GET USER NOTIFICATIONS
  async getNotifications(userId: number) {
    return this.prisma.notification_recipients.findMany({
      where: {
        user_id: userId,
      },
      include: {
        notifications: true,
      },
      orderBy: {
        created_at: 'desc',
      },
    });
  }

  // MARK AS READ
  async markAsRead(id: number) {
    return this.prisma.notification_recipients.update({
      where: { id },
      data: {
        is_read: true,
        read_at: new Date(),
      },
    });
  }

  //   async triggerNotification(body: {
  //     userId: number;
  //     title: string;
  //     message: string;
  //   }) {
  //     const notification = {
  //       title: body.title,
  //       message: body.message,
  //     };

  //     // send to socket
  //     this.gateway.sendNotification(body.userId, notification);

  //     return {
  //       success: true,
  //       message: 'Notification sent',
  //       data: notification,
  //     };
  //   }

  triggerNotification(message: string) {
    const payload = {
      title: 'Broadcast Notification',
      message,
    };

    this.gateway.sendBroadcast(payload);

    return {
      status: true,
      message: message,
    };
  }

  async createBulkEmail(
    emails: string[],
    userId: number,
  ): Promise<{ count: number }> {
    const result = await this.emailService.queueBulkEmails({
      emails,
      userId,
      subject: 'Hello',
      text: 'Bulk email test',
      html: '<p>Bulk email test</p>',
      template: 'GENERIC',
    });

    return { count: result.count };
  }

  async getPendingEmails() {
    return this.prisma.email_queue.findMany({
      where: {
        status: EMAIL_STATUS.pending,
        retries: { lt: 3 }, // retry limit
      },
      take: 5, // batch size
      orderBy: { created_at: 'asc' },
    });
  }

  // async processEmailQueue() {
  //   const emails = await this.getPendingEmails();

  //   for (const email of emails) {
  //     try {
  //       const result = await this.mailService.sendMail({
  //         to: email.to_email,
  //         subject: email.subject ?? '',
  //         html: email.body ?? '',
  //       });

  //       await this.prisma.email_queue.update({
  //         where: { id: email.id },
  //         data: {
  //           status: 'sent',
  //           message_id: result.messageId,
  //           sent_at: new Date(),
  //         },
  //       });

  //       console.log(`✅ Sent: ${email.to_email}`);
  //     } catch (err: any) {
  //       await this.prisma.email_queue.update({
  //         where: { id: email.id },
  //         data: {
  //           status: 'failed',
  //           retries: { increment: 1 },
  //           error: err.message,
  //         },
  //       });

  //       console.log(`❌ Failed: ${email.to_email}`);
  //     }
  //   }
  // }
}
