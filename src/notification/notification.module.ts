import { Module } from '@nestjs/common';

import {
  NotificationApiController,
  NotificationController,
} from '../notification/notification.controller';
import { NotificationService } from '../notification/notification.service';
import { NotificationProducer } from './notification.producer';

@Module({
  controllers: [NotificationController, NotificationApiController],
  providers: [NotificationService, NotificationProducer],
})
export class NotificationModule {}
