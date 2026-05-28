import { Injectable } from '@nestjs/common';

import { NotificationPayload } from './dto/create-user.dto';

@Injectable()
export class NotificationService {
  async sendNotification(data: NotificationPayload) {
    console.log('Notification received');

    console.log(data);

    switch (data.type) {
      case 'email':
        await this.sendEmail(data);
        break;

      case 'sms':
        await this.sendSms(data);
        break;

      default:
        console.log('Unknown notification type');
    }
  }

  async sendEmail(data: NotificationPayload) {
    console.log('Sending email...');

    console.log(`
      To: ${data.to}
      Subject: ${data.subject}
      Message: ${data.message}
    `);

    // future real email integration
  }

  async sendSms(data: NotificationPayload) {
    console.log('Sending SMS...');

    console.log(`
      To: ${data.to}
      Message: ${data.message}
    `);
  }
}
