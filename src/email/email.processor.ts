import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Job } from 'bullmq';
import { PrismaService } from 'src/prisma/prisma.service';
import { EmailWorker } from './email.worker';
import {
  EMAIL_QUEUE_NAME,
  EMAIL_STATUS,
  EmailJobData,
  getErrorMessage,
} from './email.types';

@Processor(EMAIL_QUEUE_NAME)
export class EmailProcessor extends WorkerHost {
  constructor(
    private readonly prisma: PrismaService,
    private readonly emailWorker: EmailWorker,
  ) {
    super();
  }

  async process(job: Job<EmailJobData>) {
    const { emailQueueId } = job.data;
    console.log('📩 Processing job:', job.data);

    try {
      await this.prisma.email_queue.update({
        where: { id: emailQueueId },
        data: {
          status: EMAIL_STATUS.processing,
          error: null,
        },
      });

      const delivery = await this.emailWorker.deliver(job.data);

      console.log('delivery', delivery);

      await this.prisma.email_queue.update({
        where: { id: emailQueueId },
        data: {
          status: EMAIL_STATUS.sent,
          sent_at: new Date(),
          message_id: delivery.messageId,
          retries: job.attemptsMade,
        },
      });
    } catch (error) {
      const attempts = job.attemptsMade + 1;
      const maxAttempts = job.opts.attempts ?? 1;

      await this.prisma.email_queue.update({
        where: { id: emailQueueId },
        data: {
          status:
            attempts < maxAttempts
              ? EMAIL_STATUS.retrying
              : EMAIL_STATUS.failed,
          retries: attempts,
          error: getErrorMessage(error),
        },
      });

      throw error;
    }
  }
}
