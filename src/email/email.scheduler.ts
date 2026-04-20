import { Injectable } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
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
  ) {}

  @Cron(CronExpression.EVERY_10_SECONDS)
  async processPendingManualTriggers() {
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
}
