import { Module } from '@nestjs/common';

import { DatabaseModule } from '../database/database.module';
import { ZohoModule } from '../zoho/zoho.module';

import { MigrationController } from './migration.controller';
import { MigrationService } from './migration.service';
import { MigrationScheduler } from './migration.scheduler';

@Module({
  imports: [DatabaseModule, ZohoModule],
  controllers: [MigrationController],
  providers: [MigrationService, MigrationScheduler],
})
export class MigrationModule {}
