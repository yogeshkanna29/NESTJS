export interface NotificationPayload {
  type: 'email' | 'sms';
  to: string;
  subject?: string;
  message: string;
}
