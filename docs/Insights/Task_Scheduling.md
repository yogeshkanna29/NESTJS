# Task scheduling

[Refer]('https://docs.nestjs.com/techniques/task-scheduling')

### Task scheduling allows you to schedule arbitrary code (methods/functions) to execute at a fixed date/time, at recurring intervals, or once after a specified interval. In the Linux world, this is often handled by packages like cron at the OS level. For Node.js apps, there are several packages that emulate cron-like functionality. Nest provides the @nestjs/schedule package, which integrates with the popular Node.js cron package. We'll cover this package in the current chapter.

# Installation

```bash
npm install --save @nestjs/schedule
```

To activate job scheduling, import the ScheduleModule into the root AppModule and run the forRoot() static method as shown below:

```js
import { Module } from '@nestjs/common';
import { ScheduleModule } from '@nestjs/schedule';

@Module({
  imports: [ScheduleModule.forRoot()],
})
export class AppModule {}
```

-> cron jobs, timeouts and intervals.

# Declarative cron jobs

A cron job schedules an arbitrary function (method call) to run automatically.

- Once, at a specified date/time.
- On a recurring basis

```js

import { Injectable, Logger } from '@nestjs/common';
import { Cron } from '@nestjs/schedule';

@Injectable()
export class TasksService {
  private readonly logger = new Logger(TasksService.name);

  @Cron('45 * * * * *')
  handleCron() {
    this.logger.debug('Called when the current second is 45');
  }
}
```

- Asterisk (e.g. \*)
- Ranges (e.g. 1-3,5)
- Steps (e.g. \*/2)

```bash
* * * * * *
| | | | | |
| | | | | day of week
| | | | months
| | | day of month
| | hours
| minutes
seconds (optional)
```

Some sample cron patterns are:

|                     |                                             |
| ------------------- | ------------------------------------------- |
| \* \* \* \* \* \*   | every second                                |
| 45 \* \* \* \* \*   | every minute, on the 45th second            |
| 0 10 \* \* \* \*    | every hour, at the start of the 10th minute |
| 0 _/30 9-17 _ \* \* | every 30 minutes between 9am and 5pm        |
| 0 30 11 \* \* 1-5   | Monday to Friday at 11:30am                 |

The @nestjs/schedule package provides a convenient enum with commonly used cron patterns. You can use this enum as follows:

```js

import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';

@Injectable()
export class TasksService {
  private readonly logger = new Logger(TasksService.name);

  @Cron(CronExpression.EVERY_30_SECONDS)
  handleCron() {
    this.logger.debug('Called every 30 seconds');
  }
}
```

Hint

> Use JavaScript date arithmetic to schedule jobs relative to the current date. For example, @Cron(new Date(Date.now() + 10 \* 1000)) to schedule a job to run 10 seconds after the app starts.

Also, you can supply additional options as the second parameter to the @Cron() decorator.

- name
- timeZone
- utcOffset
- waitForCompletion
- disabled

```js
import { Injectable } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';

@Injectable()
export class NotificationService {
  @Cron('* * 0 * * *', {
    name: 'notifications',
    timeZone: 'Europe/Paris',
  })
  triggerNotifications() {}
}
```

# Declarative intervals

To declare that a method should run at a (recurring) specified interval, prefix the method definition with the @Interval() decorator.

```js

@Interval(10000)
handleInterval() {
  this.logger.debug('Called every 10 seconds');
}
```

# Declarative timeouts

```js
@Timeout(5000)
handleTimeout() {
  this.logger.debug('Called once after 5 seconds');
}
```

```js
@Timeout('notifications', 2500)
handleTimeout() {}
```

# Dynamic schedule module API

cron jobs, timeouts and intervals.

# Dynamic cron jobs

Obtain a reference to a CronJob instance by name from anywhere in your code using the SchedulerRegistry API. First, inject SchedulerRegistry using standard constructor injection:

```js
constructor(private schedulerRegistry: SchedulerRegistry) {}
```

```js

@Cron('* * 8 * * *', {
  name: 'notifications',
})
triggerNotifications() {}
```

Access this job using the following:

```js
const job = this.schedulerRegistry.getCronJob('notifications');

job.stop();
console.log(job.lastDate());
```

The getCronJob() method returns the named cron job. The returned CronJob object has the following methods:

- stop()
- start()
- setTime(time: CronTime)
- lastDate()
- nextDate()
- nextDates(count: number)
- count

Create a new cron job dynamically using the SchedulerRegistry#addCronJob method, as follows:

```js

addCronJob(name: string, seconds: string) {
  const job = new CronJob(`${seconds} * * * * *`, () => {
    this.logger.warn(`time (${seconds}) for job ${name} to run!`);
  });

  this.schedulerRegistry.addCronJob(name, job);
  job.start();

  this.logger.warn(
    `job ${name} added for each minute at ${seconds} seconds!`,
  );
}
```

Delete a named cron job using the SchedulerRegistry#deleteCronJob method, as follows:

```js

deleteCron(name: string) {
  this.schedulerRegistry.deleteCronJob(name);
  this.logger.warn(`job ${name} deleted!`);
}
```

List all cron jobs using the SchedulerRegistry#getCronJobs method as follows:

```js

getCrons() {
  const jobs = this.schedulerRegistry.getCronJobs();
  jobs.forEach((value, key, map) => {
    let next;
    try {
      next = value.nextDate().toJSDate();
    } catch (e) {
      next = 'error: next fire date is in the past!';
    }
    this.logger.log(`job: ${key} -> next: ${next}`);
  });
}
```

# Dynamic intervals

```js
constructor(private schedulerRegistry: SchedulerRegistry) {}
```

And use it as follows:

```js
const interval = this.schedulerRegistry.getInterval('notifications');
clearInterval(interval);
```

Create a new interval dynamically using the SchedulerRegistry#addInterval method, as follows:

```js

addInterval(name: string, milliseconds: number) {
  const callback = () => {
    this.logger.warn(`Interval ${name} executing at time (${milliseconds})!`);
  };

  const interval = setInterval(callback, milliseconds);
  this.schedulerRegistry.addInterval(name, interval);
}
```

```js
deleteInterval(name: string) {
  this.schedulerRegistry.deleteInterval(name);
  this.logger.warn(`Interval ${name} deleted!`);
}
```

```js

getIntervals() {
  const intervals = this.schedulerRegistry.getIntervals();
  intervals.forEach(key => this.logger.log(`Interval: ${key}`));
}
```

# Dynamic timeouts

Obtain a reference to a timeout with the SchedulerRegistry#getTimeout method. As above, inject SchedulerRegistry using standard constructor injection:

```js
constructor(private readonly schedulerRegistry: SchedulerRegistry) {}
```

And use it as follows:

```js
const timeout = this.schedulerRegistry.getTimeout('notifications');
clearTimeout(timeout);
```

```js

addTimeout(name: string, milliseconds: number) {
  const callback = () => {
    this.logger.warn(`Timeout ${name} executing after (${milliseconds})!`);
  };

  const timeout = setTimeout(callback, milliseconds);
  this.schedulerRegistry.addTimeout(name, timeout);
}
```

```js

deleteTimeout(name: string) {
  this.schedulerRegistry.deleteTimeout(name);
  this.logger.warn(`Timeout ${name} deleted!`);
}
```

```js

getTimeouts() {
  const timeouts = this.schedulerRegistry.getTimeouts();
  timeouts.forEach(key => this.logger.log(`Timeout: ${key}`));
}
```

[example]('https://github.com/nestjs/nest/tree/master/sample/27-scheduling')
