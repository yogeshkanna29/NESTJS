import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression, Interval, Timeout } from '@nestjs/schedule';
import { PrismaService } from 'src/prisma/prisma.service';
import { EmailQueue } from './email.queue';
import { EMAIL_STATUS } from './email.types';

const MANUAL_TRIGGER = 'MANUAL_TRIGGER';
const MANUAL_TRIGGER_BATCH_SIZE = 20;

@Injectable()
export class EmailScheduler {
  constructor(
    private readonly prisma: PrismaService,
    private readonly emailQueue: EmailQueue,
    private readonly logger = new Logger(EmailScheduler.name),
  ) {}

  // Example for Cron
  @Cron(CronExpression.EVERY_12_HOURS)
  async processPendingManualTriggers() {
    this.logger.debug('Called every 12 hours');
    const emails = await this.prisma.email_queue.findMany({
      where: {
        type: MANUAL_TRIGGER,
        status: EMAIL_STATUS.pending,
      },
      orderBy: {
        created_at: 'asc',
      },
      take: MANUAL_TRIGGER_BATCH_SIZE,
    });
    console.log('📩 Emails found:', emails.length);

    await Promise.all(
      emails.map((email) =>
        this.emailQueue.enqueue({
          emailQueueId: email.id,
          to: email.to_email,
          subject: email.subject ?? '',
          html: email.body ?? undefined,
          template: 'GENERIC',
        }),
      ),
    );
  }

  // Example for Interval
  @Interval(10000)
  handleInterval() {
    this.logger.debug('Called every 10 seconds');
  }

  // Example for Timeout
  @Timeout(5000)
  handleTimeout() {
    this.logger.debug('Called once after 5 seconds');
  }
}
