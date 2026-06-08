import { Injectable } from '@nestjs/common';
import { ZohoApiService } from '../zoho/zoho-api.service';
import { PostgresService } from 'src/database/postgres.service';

@Injectable()
export class MigrationService {
  constructor(
    private readonly zohoApi: ZohoApiService,
    private readonly postgresService: PostgresService,
  ) {}

  async migrateUsers() {
    const data = await this.zohoApi.getReportData('All_Employee_Databases');

    console.log(`${data.data.length} users fetched`);

    return data;
  }

  async migrateReport(reportName: string) {
    const data = await this.zohoApi.getReportData(reportName);
    console.log(
      `${data.data.length} ${reportName} table records fetched successfully`,
    );
    return data.data;
  }

  async dropAllTables(): Promise<void> {
    await this.postgresService.dropAllTables();
  }

  async migrateReportDetails() {
    const createdTables: string[] = [];
    const existingTables: string[] = [];

    const data = await this.zohoApi.getReportDetails();

    for (const report of data.reports) {
      const tableName = report.link_name
        .toLowerCase()
        .replace(/[^a-z0-9_]/g, '_'); // Space to single underscore

      const reportData = await this.zohoApi.getReportData(report.link_name);

      await this.postgresService.createTableFromData(
        tableName,
        reportData.data,
      );

      await this.postgresService.insertRecords(tableName, reportData.data);

      console.log(`Migrated ${reportData.data.length} records to ${tableName}`);
    }

    return {
      totalReports: data.reports.length,
      createdTables,
      existingTables,
    };
  }
}
