import { Injectable } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { EmailQueue } from './email.queue';
import {
  EMAIL_STATUS,
  QueueBulkEmailInput,
  QueueEmailInput,
} from './email.types';

@Injectable()
export class EmailService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly emailQueue: EmailQueue,
  ) {}

  async queueWelcomeEmail(email: string, userId?: bigint | number | null) {
    return this.queueEmail({
      to: email,
      userId,
      subject: 'Welcome!',
      text: 'Welcome to our platform.',
      html: '<p>Welcome to our platform.</p>',
      template: 'WELCOME',
    });
  }

  async queueEmail(input: QueueEmailInput) {
    const record = await this.prisma.email_queue.create({
      data: {
        user_id: this.normalizeUserId(input.userId),
        to_email: input.to,
        subject: input.subject,
        body: input.html ?? input.text ?? '',
        status: EMAIL_STATUS.pending,
        retries: 0,
        error: null,
        sent_at: null,
        type: input.recordType ?? input.template ?? 'GENERIC',
      },
    });

    await this.emailQueue.enqueue({
      emailQueueId: record.id,
      to: input.to,
      subject: input.subject,
      text: input.text,
      html: input.html,
      template: input.template ?? 'GENERIC',
    });

    return record;
  }

  async queueBulkEmails(input: QueueBulkEmailInput) {
    const jobs = await Promise.all(
      input.emails.map((email) =>
        this.queueEmail({
          to: email,
          subject: input.subject,
          text: input.text,
          html: input.html,
          userId: input.userId,
          template: input.template ?? 'GENERIC',
        }),
      ),
    );

    return {
      count: jobs.length,
      jobs,
    };
  }

  private normalizeUserId(userId?: bigint | number | null) {
    if (userId === undefined || userId === null) {
      return null;
    }

    return Number(userId);
  }
}
