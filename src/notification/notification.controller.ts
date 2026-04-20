import { Controller, Get, Post, Body, Param } from '@nestjs/common';
import { NotificationService } from './notification.service';
import { CreateNotificationDto } from './dto/create-notification.dto/create-notification.dto';

@Controller('notifications')
export class NotificationController {
  constructor(private service: NotificationService) {}

  // CREATE NOTIFICATION
  @Post()
  create(@Body() body: CreateNotificationDto) {
    return this.service.createNotification(body);
  }

  // GET USER NOTIFICATIONS
  @Get(':userId')
  get(@Param('userId') userId: string) {
    return this.service.getNotifications(Number(userId));
  }

  // MARK AS READ
  @Post('read/:id')
  markRead(@Param('id') id: string) {
    return this.service.markAsRead(Number(id));
  }

  //   @Post('trigger')
  //   trigger(@Body() body: any) {
  //     return this.service.triggerNotification(body);
  //   }

  @Post('trigger')
  trigger(@Body() body: { message: any }) {
    return this.service.triggerNotification(body?.message);
  }
}
