# Step 1 — Install Packages

```bash
npm install @nestjs/microservices amqplib amqp-connection-manager
```

## Step 2 — Configure RabbitMQ in main.ts

```bash
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';

import { MicroserviceOptions, Transport } from '@nestjs/microservices';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  app.connectMicroservice<MicroserviceOptions>({
    transport: Transport.RMQ,
    options: {
      urls: ['amqp://localhost:5672'],
      queue: 'notification_queue',
      queueOptions: {
        durable: false,
      },
    },
  });

  await app.startAllMicroservices();

  await app.listen(3000);

  console.log('App running on port 3000');
}

bootstrap();
```

# Step 3 — Create Notification Service

```bash
import { Injectable } from '@nestjs/common';

@Injectable()
export class NotificationService {

  async sendNotification(data: any) {
    console.log('Notification received');

    console.log(data);

    // future:
    // send email
    // send sms
    // push notification
  }
}
```

# Step 4 — Create Consumer Controller

This is the RabbitMQ listener.

```ts
import { Controller } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';

import { NotificationService } from './notification.service';

@Controller()
export class NotificationController {
  constructor(private readonly notificationService: NotificationService) {}

  @MessagePattern('send_notification')
  async handleNotification(@Payload() data: any) {
    console.log('Message from RabbitMQ');

    await this.notificationService.sendNotification(data);
  }
}
```

# Step 5 — Register Module

```bash
import { Module } from '@nestjs/common';

import { NotificationController } from './notification/notification.controller';
import { NotificationService } from './notification/notification.service';

@Module({
  imports: [],
  controllers: [NotificationController],
  providers: [NotificationService],
})
export class AppModule {}
```

# Step 6 — Create Producer API

notification.producer.ts

```ts
import { Injectable, OnModuleInit } from '@nestjs/common';

import {
  ClientProxy,
  ClientProxyFactory,
  Transport,
} from '@nestjs/microservices';

@Injectable()
export class NotificationProducer implements OnModuleInit {
  private client: ClientProxy;

  onModuleInit() {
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
  }

  async send(data: any) {
    return this.client.emit('send_notification', data);
  }
}
```

# Step 7 — Create API Endpoint

```ts
import { Controller, Post, Body } from '@nestjs/common';
import { NotificationProducer } from './notification.producer';

@Controller('notification')
export class NotificationApiController {
  constructor(private readonly notificationProducer: NotificationProducer) {}

  @Post()
  async sendNotification(@Body() body: any) {
    await this.notificationProducer.send(body);

    return {
      message: 'Notification queued successfully',
    };
  }
}
```

# Step 8 — Register Producer

```ts
import { Module } from '@nestjs/common';

import { NotificationController } from './notification/notification.controller';
import { NotificationService } from './notification/notification.service';

import { NotificationProducer } from './notification/notification.producer';
import { NotificationApiController } from './notification/notification-api.controller';

@Module({
  controllers: [NotificationController, NotificationApiController],

  providers: [NotificationService, NotificationProducer],
})
export class AppModule {}
```

# Step 9 — Start RabbitMQ

Using Docker:

```bash
docker run -d \
  --hostname rabbit-host \
  --name rabbitmq \
  -p 5672:5672 \
  -p 15672:15672 \
  rabbitmq:3-management
```

RabbitMQ dashboard:

> http://localhost:15672

Login:

> username: guest
> password: guest

# Step 10 — Test API

POST http://localhost:3000/notification

# What Docker Helps With

## Development
* consistent environment
* easy setup
* dependency isolation

## Deployment
* easy server deployment
* scalability
* portability

## Microservices

Perfect for:

* NestJS services
* RabbitMQ
* databases
* Redis

# Basic Docker Concepts

## Image
Blueprint/template.

Example:

Node image
PostgreSQL image

## Container
Running instance of image.

## Dockerfile
Instructions to build app image.

## Docker Compose
Runs multiple containers together.
Example:

```bash
App
RabbitMQ
PostgreSQL
Redis
```

Install Docker on Linux (Ubuntu)
Official docs:
[Docker_Installation_Guide]('https://docs.docker.com/engine/install/ubuntu')

Build Docker Image

```bash
docker build -t nest-app .
```

Run Container
```bash
docker run -p 3000:3000 nest-app
```


