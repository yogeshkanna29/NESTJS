import { Injectable } from '@nestjs/common';
import { ZohoApiService } from '../zoho/zoho-api.service';
import { PostgresService } from 'src/database/postgres.service';
import { ReportFormMapping } from 'src/zoho/zoho.contants';
import { MetaResponses } from './dto/migration.type';
import { ZohoMetaFormData } from 'src/zoho/dto/zoho.type';

@Injectable()
export class MigrationService {
  constructor(
    private readonly zohoApi: ZohoApiService,
    private readonly postgresService: PostgresService,
  ) {}

  async migrateUsers() {
    const data = await this.zohoApi.getReportDataWithMaxLimit(
      'All_Employee_Databases',
    );

    console.log(`${data.length} users fetched`);

    return data;
  }

  async migrateReport(reportName: string) {
    const data = await this.zohoApi.getReportDataWithMaxLimit(reportName);
    console.log(
      `${data.length} ${reportName} table records fetched successfully`,
    );
    return data;
  }

  async dropAllTables(): Promise<void> {
    await this.postgresService.dropAllTables();
  }

  async dropTable(dbName: string): Promise<void> {
    await this.postgresService.dropTable(dbName);
  }

  async migrateReportDetails() {
    try {
      const createdTables: string[] = [];
      const existingTables: string[] = [];
      const reportsNotFound: string[] = [];
      const reportsAndRRecordsCounts: {
        reportName: string;
        recordCount: number;
      }[] = [];

      const data = await this.zohoApi.getAllReportDetails();

      for (const report of data.reports) {
        const tableName = report.link_name
          .toLowerCase()
          .replace(/[^a-z0-9_]/g, '_');

        if (report.type === 1) {
          const reportData = await this.zohoApi.getReportDataWithMaxLimit(
            report.link_name,
          );

          const formName: string = ReportFormMapping[report.link_name];
          const metaData = await this.zohoApi.getFormMetaDetails(formName);

          const allMetas = metaData.fields;

          const normalizedData = reportData.map(
            (record: Record<string, unknown>) => {
              const transformed: Record<string, unknown> = {};

              for (const [key, value] of Object.entries(record)) {
                const normalizedKey = key.replace(/\./g, '_');

                if (normalizedKey in transformed) {
                  // console.warn(
                  //   `Collision detected in ${report.link_name}: "${key}" -> "${normalizedKey}"`,
                  // );
                  continue; // keep first value
                }

                transformed[normalizedKey] = value;
              }

              return transformed;
            },
          );

          await this.postgresService.createTableFromData(
            tableName,
            normalizedData,
            allMetas,
          );

          await this.postgresService.insertRecords(tableName, normalizedData);

          console.log(
            `Migrated ${normalizedData.length} records to ${tableName}`,
          );

          reportsAndRRecordsCounts.push({
            reportName: report.link_name,
            recordCount: normalizedData.length,
          });
        } else {
          reportsNotFound.push(report.link_name);
        }
      }

      return {
        totalReports: data.reports.length,
        createdTables,
        existingTables,
        reportsNotFound,
        reportsAndRRecordsCounts,
      };
    } catch (error) {
      console.error('Error migrating report details:', error);
      throw error;
    }
  }
}
