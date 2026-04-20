import { Injectable } from '@nestjs/common';
import { SendGridService } from 'src/sendgrid/sendgrid.service';
import { EmailDeliveryResult, EmailJobData } from './email.types';

@Injectable()
export class EmailWorker {
  constructor(private readonly sendGridService: SendGridService) {}

  async deliver(job: EmailJobData): Promise<EmailDeliveryResult> {
    const response = await this.sendGridService.send({
      to: job.to,
      subject: job.subject,
      text: job.text,
      html: job.html,
    });

    return {
      messageId: this.extractMessageId(response),
    };
  }

  private extractMessageId(response: unknown): string | undefined {
    if (!Array.isArray(response) || response.length === 0) {
      return undefined;
    }

    const [firstResponse] = response as unknown[];

    if (typeof firstResponse !== 'object' || firstResponse === null) {
      return undefined;
    }

    const responseRecord = firstResponse as Record<string, unknown>;
    const headers = responseRecord.headers;

    if (typeof headers !== 'object' || headers === null) {
      return undefined;
    }

    const headerRecord = headers as Record<string, unknown>;
    const messageId = headerRecord['x-message-id'];

    return typeof messageId === 'string' ? messageId : undefined;
  }
}
