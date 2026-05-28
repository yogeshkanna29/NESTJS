import {
  Injectable,
  OnApplicationShutdown,
  OnModuleInit,
} from '@nestjs/common';

import {
  ClientProxy,
  ClientProxyFactory,
  Transport,
} from '@nestjs/microservices';
import { firstValueFrom } from 'rxjs';

import { NotificationPayload } from './dto/create-user.dto';

@Injectable()
export class NotificationProducer
  implements OnModuleInit, OnApplicationShutdown
{
  private client: ClientProxy;

  async onModuleInit() {
    this.client = ClientProxyFactory.create({
      transport: Transport.RMQ,
      options: {
        urls: ['amqp://localhost:5672'],
        queue: 'notification_queue',
        queueOptions: {
          durable: false,
        },
      },
    });

    await this.client.connect();
  }

  async send(data: NotificationPayload) {
    await firstValueFrom(this.client.emit('send_notification', data));
  }

  async onApplicationShutdown() {
    await this.client?.close();
  }
}
