export const EMAIL_QUEUE_NAME = 'email';
export const EMAIL_SEND_JOB = 'send-email';

export const EMAIL_STATUS = {
  pending: 'PENDING',
  processing: 'PROCESSING',
  retrying: 'RETRYING',
  sent: 'SENT',
  failed: 'FAILED',
} as const;

export type EmailTemplate = 'WELCOME' | 'GENERIC';
export type EmailQueueRecordType = EmailTemplate | 'MANUAL_TRIGGER';
export type EmailQueueStatus = (typeof EMAIL_STATUS)[keyof typeof EMAIL_STATUS];

export interface EmailJobData {
  emailQueueId: number;
  to: string;
  subject: string;
  text?: string;
  html?: string;
  template: EmailTemplate;
}

export interface QueueEmailInput {
  to: string;
  subject: string;
  text?: string;
  html?: string;
  userId?: bigint | number | null;
  template?: EmailTemplate;
  recordType?: EmailQueueRecordType;
}

export interface QueueBulkEmailInput {
  emails: string[];
  subject: string;
  text?: string;
  html?: string;
  userId?: bigint | number | null;
  template?: EmailTemplate;
}

export interface EmailDeliveryResult {
  messageId?: string;
}

export function getErrorMessage(error: unknown): string {
  if (error instanceof Error) {
    return error.message;
  }

  return 'Email delivery failed';
}
