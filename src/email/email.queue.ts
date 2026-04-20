import { Injectable } from '@nestjs/common';
import { InjectQueue } from '@nestjs/bullmq';
import { Queue } from 'bullmq';
import { EMAIL_QUEUE_NAME, EMAIL_SEND_JOB, EmailJobData } from './email.types';

@Injectable()
export class EmailQueue {
  constructor(
    @InjectQueue(EMAIL_QUEUE_NAME)
    private readonly emailQueue: Queue<EmailJobData>,
  ) {}

  async enqueue(data: EmailJobData) {
    return this.emailQueue.add(EMAIL_SEND_JOB, data, {
      jobId: this.buildJobId(data.emailQueueId),
      attempts: 3,
      backoff: {
        type: 'exponential',
        delay: 5000,
      },
      removeOnComplete: 100,
      removeOnFail: false,
    });
  }

  private buildJobId(emailQueueId: number): string {
    return `email-${emailQueueId}`;
  }
}
