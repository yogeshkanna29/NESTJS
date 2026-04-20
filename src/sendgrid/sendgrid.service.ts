import { Injectable } from '@nestjs/common';
import sgMail from '@sendgrid/mail';

interface SendEmailInput {
  to: string;
  subject: string;
  text?: string;
  html?: string;
}

@Injectable()
export class SendGridService {
  constructor() {
    const apiKey = process.env.SENDGRID_API_KEY;

    if (!apiKey) {
      throw new Error('SENDGRID_API_KEY missing');
    }

    sgMail.setApiKey(apiKey);
  }

  async send(input: SendEmailInput): Promise<unknown> {
    try {
      const message = {
        to: input.to,
        from: process.env.EMAIL_FROM!,
        subject: input.subject,
        text: input.text ?? ' ',
        ...(input.html ? { html: input.html } : {}),
      };

      return await sgMail.send(message);
    } catch (err) {
      console.error('SendGrid Error:', err);
      throw err;
    }
  }

  async sendWelcome(email: string) {
    return this.send({
      to: email,
      subject: 'Welcome!',
      text: 'Welcome to our platform.',
      html: '<p>Welcome to our platform.</p>',
    });
  }
}
