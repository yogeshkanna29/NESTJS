import { Injectable } from '@nestjs/common';

import { Cron } from '@nestjs/schedule';

import { ZohoAuthService } from '../zoho/zoho-auth.service';
import { MigrationService } from './migration.service';

@Injectable()
export class MigrationScheduler {
  constructor(
    private readonly auth: ZohoAuthService,
    private readonly migration: MigrationService,
  ) {}

  @Cron('0 */50 * * * *')
  async refreshToken() {
    await this.auth.refreshToken();
  }

  @Cron('0 */15 * * * *')
  async syncCustomers() {
    await this.migration.migrateUsers();
  }
}
