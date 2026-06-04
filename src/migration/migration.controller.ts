import { Controller, Get, Param } from '@nestjs/common';

import { ApiOperation, ApiTags } from '@nestjs/swagger';

import { MigrationService } from './migration.service';

@ApiTags('Migration')
@Controller('migration')
export class MigrationController {
  constructor(private readonly migrationService: MigrationService) {}

  @Get('health')
  @ApiOperation({
    summary: 'Application Health Check',
  })
  health() {
    return {
      status: 'UP',
      timestamp: new Date(),
    };
  }

  @Get('users')
  @ApiOperation({
    summary: 'Run User Migration',
  })
  async migrateUsers() {
    return this.migrationService.migrateUsers();
  }

  @Get('report/:reportName')
  @ApiOperation({
    summary: 'Run Migration For Specific Report',
  })
  async migrateReport(
    @Param('reportName')
    reportName: string,
  ) {
    return this.migrationService.migrateReport(reportName);
  }
}
