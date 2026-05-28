import { Body, Controller, Post } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';

import { NotificationService } from './notification.service';
import { NotificationProducer } from './notification.producer';
import type { NotificationPayload } from './dto/create-user.dto';

@Controller()
export class NotificationController {
  constructor(private readonly notificationService: NotificationService) {}

  @MessagePattern('send_notification')
  async handleNotification(@Payload() data: NotificationPayload) {
    console.log('Message from RabbitMQ');

    await this.notificationService.sendNotification(data);
  }
}

@Controller('notification')
export class NotificationApiController {
  constructor(private readonly notificationProducer: NotificationProducer) {}

  @Post('test')
  test() {
    return 'working';
  }

  @Post('send')
  async sendNotification(@Body() body: NotificationPayload) {
    await this.notificationProducer.send(body);

    return {
      message: 'Notification queued successfully',
    };
  }
}
