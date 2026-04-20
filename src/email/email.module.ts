import { Module } from '@nestjs/common';
import { BullModule } from '@nestjs/bullmq';
import { EmailQueue } from './email.queue';
import { EmailProcessor } from './email.processor';
import { PrismaModule } from 'src/prisma/prisma.module';
import { EmailService } from './email.service';
import { EmailWorker } from './email.worker';
import { EmailScheduler } from './email.scheduler';
import { SendGridService } from 'src/sendgrid/sendgrid.service';
import { EMAIL_QUEUE_NAME } from './email.types';

@Module({
  imports: [
    PrismaModule,
    BullModule.registerQueue({
      name: EMAIL_QUEUE_NAME,
    }),
  ],
  providers: [
    EmailQueue,
    EmailProcessor,
    EmailService,
    EmailWorker,
    EmailScheduler,
    SendGridService,
  ],
  exports: [EmailService],
})
export class EmailModule {}
