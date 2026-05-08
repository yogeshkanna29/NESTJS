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



