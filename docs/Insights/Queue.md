# Queue

[Queue-based load leveling Pattern - System Design]('https://www.geeksforgeeks.org/system-design/queue-based-load-leveling-pattern-system-design/#what-is-queuebased-load-leveling')

Key Components of Queue-Based Load Leveling

1. Producers (Request Generators)
2. Queue (Buffer)
3. Consumers (Request Processors)
4. Load balancer
5. Monitoring and control mechanism

How Queue-Based Load Leveling Works?

* Step 1: Task Generation
* Step 2: Queue as a Buffer
* Step 3: Task Prioritization
* Step 4: Task Processing by Consumers
* Step 5: Dynamic Scalability
* Step 6: Monitoring and Feedback

Benefits of Queue-Based Load Leveling

* Improved System Stability
* Efficient Resource Utilization
* Smooth Handling of Traffic Spikes
* Increased Scalability
* Decoupling of Services

Challenges of Queue-Based Load Leveling

* Increased Latency
* Queue Overload
* Handling Large Traffic
* Task Prioritization and Starvation
* Complex Error Handling

Real-World Examples of Queue-based load leveling Pattern

1. Amazon Web Services (AWS) - SQS (Simple Queue Service)
2. Netflix - Video Streaming and Transcoding
3. Uber - Ride Matching and Dispatching

Use Cases of Queue-based load leveling Pattern

* Handling Traffic Spikes in Web Applications
* Batch Processing
* Email Campaign Management
* Microservices Communication
* Real-Time Data Processing

Best Practices for Implementing Queue-Based Load Leveling

* Choose the appropriate message queue
> Popular message queue services include Amazon SQS, RabbitMQ, Kafka, and Azure Queue Storage.

* Asynchronous processing
* Persistence
* Redundancy
* Processing time
* Rate limiting
* Message timeouts


# Nest JS brief doc

# 1. Queues

[Refer]('https://docs.nestjs.com/techniques/queues#queues)

- powerful design pattern
- deal with common application scaling and performance challenges

Smooth out processing peaks.

1. queue -> worker processes

Break up monolithic tasks that may otherwise block the Node.js event loop.

2. freeing up user-facing processes to remain responsive.

Provide a reliable communication channel across various services.

3. When Queue producers or consumers fail, their state is preserved and task handling can restart automatically when nodes are restarted.

* Nest provides the @nestjs/bullmq package for BullMQ integration and @nestjs/bull package for Bull integration.
* Both BullMQ and Bull use Redis to persist job data
---

# 2. BullMQ installation

```bash
npm install --save @nestjs/bullmq bullmq
```

1. Once the installation process is complete, we can import the BullModule into the root AppModule.

```bash

import { Module } from '@nestjs/common';
import { BullModule } from '@nestjs/bullmq';

@Module({
  imports: [
    BullModule.forRoot({
      connection: {
        host: 'localhost',
        port: 6379,
      },
    }),
  ],
})
export class AppModule {}
```

The forRoot() method is used to - register a bullmq
connection: ConnectionOptions - Redis connection
prefix: string - Prefix for all queue keys. Optional.
defaultJobOptions: JobOpts - Options to control the default settings for new jobs. Optional.
settings: AdvancedSettings - Advanced Queue configuration settings.
extraOptions - Extra options for module init.

---

2. To register a queue, import the BullModule.registerQueue() dynamic module, as follows:

```bash

BullModule.registerQueue({
  name: 'audio',
});
```

Hint
> Create multiple queues by passing multiple comma-separated configuration objects to the registerQueue() method.

3. You can also override some of the pre-configured options for a specific queue, as follows:

```bash

BullModule.registerQueue({
  name: 'audio',
  connection: {
    port: 6380,
  },
});
```

- BullMQ also supports parent - child relationships between jobs.

```bash

BullModule.registerFlowProducer({
  name: 'flowProducerName',
});
```

* Since jobs are persisted in Redis, each time a specific named queue is instantiated (e.g., when an app is started/restarted), it attempts to process any old jobs that may exist from a previous unfinished session.

* Each queue can have one or many producers, consumers, and listeners. Consumers retrieve jobs from the queue in a specific order: FIFO (the default), LIFO, or according to priorities. Controlling queue processing order is discussed

# 3. Named configurations

- If your queues connect to multiple different Redis instances, you can use a technique called named configurations. 

```bash

BullModule.forRoot('alternative-config', {
  connection: {
    port: 6381,
  },
});
```
With this in place, you can now point to this configuration in the registerQueue() options object:

```bash

BullModule.registerQueue({
  configKey: 'alternative-config',
  name: 'video',
});
```

# 4. Producers

- Job producers add jobs to queue. Producers are typically application services (Nest providers). 

```bash

import { Injectable } from '@nestjs/common';
import { Queue } from 'bullmq';
import { InjectQueue } from '@nestjs/bullmq';

@Injectable()
export class AudioService {
  constructor(@InjectQueue('audio') private audioQueue: Queue) {}
}
```

- Now, add a job by calling the queue's add() method, passing a user-defined job object.
- This allows you to create specialized consumers that will only process jobs with a given name.

```bash

const job = await this.audioQueue.add('transcode', {
  foo: 'bar',
});
```

# 5. Job options

- Jobs can have additional options associated with them. Pass an options object after the job argument in the Queue.add()

priority: number
delay: number
attempts: number
repeat: RepeatOpts
backoff: number | BackoffOpts
lifo: boolean
jobId: number | string
removeOnComplete: boolean | number
removeOnFail: boolean | number
stackTraceLimit: number

[Refer bullmq documentation]('https://api.docs.bullmq.io/types/v4.JobsOptions.html)

# 6. Consumers

- A consumer is a class defining methods that either process jobs added into the queue, or listen for events on the queue, or both.

Declare a consumer class using the @Processor() decorator as follows:

```bash

import { Processor } from '@nestjs/bullmq';

@Processor('audio')
export class AudioConsumer {}
```

Hint
> Consumers must be registered as providers so the @nestjs/bullmq package can pick them up.

```bash

import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Job } from 'bullmq';

@Processor('audio')
export class AudioConsumer extends WorkerHost {
  async process(job: Job<any, any, string>): Promise<any> {
    let progress = 0;
    for (let i = 0; i < 100; i++) {
      await doSomething(job.data);
      progress += 1;
      await job.updateProgress(progress);
    }
    return {};
  }
}
```

Warning
> This doesn't work with BullMQ, keep reading.

```bash

@Process('transcode')
async transcode(job: Job<unknown>) { ... }
```

This behavior is not supported in BullMQ due to confusions it generated. Instead, you need switch cases to call different services or logic for each job name:


```bash

import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Job } from 'bullmq';

@Processor('audio')
export class AudioConsumer extends WorkerHost {
  async process(job: Job<any, any, string>): Promise<any> {
    switch (job.name) {
      case 'transcode': {
        let progress = 0;
        for (i = 0; i < 100; i++) {
          await doSomething(job.data);
          progress += 1;
          await job.progress(progress);
        }
        return {};
      }
      case 'concatenate': {
        await doSomeLogic2();
        break;
      }
    }
  }
}
```

# 7. Request-scoped consumers

- When a consumer is flagged as request-scoped, a new instance of the class will be created exclusively for each job.

```bash

@Processor({
  name: 'audio',
  scope: Scope.REQUEST,
})
```

JOB_REF

```bash

constructor(@Inject(JOB_REF) jobRef: Job) {
  console.log(jobRef);
}
```

Hint
> The JOB_REF token is imported from the @nestjs/bullmq package.

# 8. Event listeners

- BullMQ generates a set of useful events when queue and/or job state changes occur. These events can be subscribed to at the Worker level using the @OnWorkerEvent(event) decorator, or at the Queue level with a dedicated listener class and the @OnQueueEvent(event) decorator.

```js

import { Processor, Process, OnWorkerEvent } from '@nestjs/bullmq';
import { Job } from 'bullmq';

@Processor('audio')
export class AudioConsumer {
  @OnWorkerEvent('active')
  onActive(job: Job) {
    console.log(
      `Processing job ${job.id} of type ${job.name} with data ${job.data}...`,
    );
  }

  // ...
}
```

- QueueEvent listeners must use the @QueueEventsListener(queue) decorator and extend the QueueEventsHost class provided by @nestjs/bullmq.

```js

import {
  QueueEventsHost,
  QueueEventsListener,
  OnQueueEvent,
} from '@nestjs/bullmq';

@QueueEventsListener('audio')
export class AudioEventsListener extends QueueEventsHost {
  @OnQueueEvent('active')
  onActive(job: { jobId: string; prev?: string }) {
    console.log(`Processing job ${job.jobId}...`);
  }

  // ...
}
```

Hint
> QueueEvent Listeners must be registered as providers so the @nestjs/bullmq package can pick them up.

# 9. Queue management

- Queues have an API that allows you to perform management functions like pausing and resuming, retrieving the count of jobs in various states, and several more. You can find the full queue API here. Invoke any of these methods directly on the Queue object, as shown below with the pause/resume examples.

```js
await audioQueue.pause();
```

```js
await audioQueue.resume();
```

# 10. Separate processes

- Job handlers can also be run in a separate (forked) process (source). This has several advantages:

1. The process is sandboxed so if it crashes it does not affect the worker.
2. You can run blocking code without affecting the queue (jobs will not stall).
3. Much better utilization of multi-core CPUs.
4. Less connections to redis.

```js

import { Module } from '@nestjs/common';
import { BullModule } from '@nestjs/bullmq';
import { join } from 'node:path';

@Module({
  imports: [
    BullModule.registerQueue({
      name: 'audio',
      processors: [join(__dirname, 'processor.js')],
    }),
  ],
})
export class AppModule {}
```

# 11. Async configuration

- You may want to pass bullmq options asynchronously instead of statically. In this case, use the forRootAsync() method which provides several ways to deal with async configuration. Likewise, if you want to pass queue options asynchronously, use the registerQueueAsync() method.

```js

BullModule.forRootAsync({
  useFactory: () => ({
    connection: {
      host: 'localhost',
      port: 6379,
    },
  }),
});
```

Our factory behaves like any other asynchronous provider 

```js

BullModule.forRootAsync({
  imports: [ConfigModule],
  useFactory: async (configService: ConfigService) => ({
    connection: {
      host: configService.get('QUEUE_HOST'),
      port: configService.get('QUEUE_PORT'),
    },
  }),
  inject: [ConfigService],
});
```

Alternatively, you can use the useClass syntax:

```js

BullModule.forRootAsync({
  useClass: BullConfigService,
});
```

The construction above will instantiate BullConfigService inside BullModule and use it to provide an options object by calling createSharedConfiguration().

```js

@Injectable()
class BullConfigService implements SharedBullConfigurationFactory {
  createSharedConfiguration(): BullModuleOptions {
    return {
      connection: {
        host: 'localhost',
        port: 6379,
      },
    };
  }
}
```

In order to prevent the creation of BullConfigService inside BullModule and use a provider imported from a different module, you can use the useExisting syntax.

```js

BullModule.forRootAsync({
  imports: [ConfigModule],
  useExisting: ConfigService,
});
```

# 12. Manual registration

- By default, BullModule automatically registers BullMQ components (queues, processors, and event listener services) in the onModuleInit lifecycle function. However, in some cases, this behavior may not be ideal. To prevent automatic registration, enable manualRegistration in BullModule like this:

```js

BullModule.forRoot({
  extraOptions: {
    manualRegistration: true,
  },
});
```

To register these components manually, inject BullRegistrar and call the register function, ideally within OnModuleInit or OnApplicationBootstrap.

```bash

import { Injectable, OnModuleInit } from '@nestjs/common';
import { BullRegistrar } from '@nestjs/bullmq';

@Injectable()
export class AudioService implements OnModuleInit {
  constructor(private bullRegistrar: BullRegistrar) {}

  onModuleInit() {
    if (yourConditionHere) {
      this.bullRegistrar.register();
    }
  }
}
```

