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
    description: 'Returns the health status of the application',
  })
  health() {
    return {
      status: 'UP',
      timestamp: new Date(),
    };
  }

  @Get('reports')
  @ApiOperation({
    summary: 'Get All Reports',
  })
  async getAllReportDetails() {
    return this.migrationService.migrateReportDetails();
  }

  @Get('drop-table/:dbName')
  @ApiOperation({
    summary: 'Drop All Tables',
  })
  async dropTable(@Param('dbName') dbName: string) {
    return this.migrationService.dropTable(dbName);
  }

  @Get('drop-tables')
  @ApiOperation({
    summary: 'Drop All Tables',
  })
  async dropAllTables() {
    return this.migrationService.dropAllTables();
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
