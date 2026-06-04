import { Injectable } from '@nestjs/common';

import { ZohoApiService } from '../zoho/zoho-api.service';

@Injectable()
export class MigrationService {
  constructor(private readonly zohoApi: ZohoApiService) {}

  async migrateUsers() {
    const data = await this.zohoApi.getReportData('All_Employee_Databases');

    console.log(`${data.data.length} users fetched`);

    return data;
  }

  async migrateReport(reportName: string) {
    const data = await this.zohoApi.getReportData(reportName);

    return data.data;
  }
}
