import { Injectable } from '@nestjs/common';
import axios from 'axios';
import { ZohoAuthService } from './zoho-auth.service';
import {
  ZohoFormResponse,
  ZohoReportResponse,
  ZohoReportsResponse,
} from './dto/zoho.type';
import { ZohoUrlType } from './zoho.contants';

@Injectable()
export class ZohoApiService {
  constructor(private readonly auth: ZohoAuthService) {}

  /**
   * Fetches report data from Zoho Creator.
   *
   * @param reportName - The link name of the report.
   * @param maxRecords - Maximum number of records to fetch.
   * @param criteria - ID should be greater than the lastId
   * @returns Array of report records.
   */

  async getReportData(reportName: string) {
    const allRecords: Record<string, unknown>[] = [];
    let lastAddedTime: string | null = null;

    const batchSize = 200;

    while (true) {
      const params: Record<string, string | number> = {
        max_records: batchSize,
      };

      if (lastAddedTime) {
        params.criteria = `(Added_Time > '${lastAddedTime}')`;
      }

      const response = await axios.get<ZohoReportResponse>(
        `${process.env.ZOHO_CREATOR_URL}/${ZohoUrlType.DATA}/${process.env.ZOHO_OWNER_NAME}/${process.env.ZOHO_APP_NAME}/report/${reportName}`,
        {
          params,
          headers: {
            Authorization: `Zoho-oauthtoken ${this.auth.getToken()}`,
            Accept: 'application/json',
          },
        },
      );

      const records = response.data.data ?? [];

      console.log(
        `Fetched ${records.length} records. Total: ${
          allRecords.length + records.length
        }`,
      );

      if (records.length === 0) {
        break;
      }

      allRecords.push(...records);

      if (records.length < batchSize) {
        break;
      }

      const lastRecord = records[records.length - 1];

      lastAddedTime = String(lastRecord.Added_Time);

      console.log('Next Added_Time:', lastAddedTime);

      await new Promise((resolve) => setTimeout(resolve, 500));
    }

    return allRecords;
  }

  /**
   * Fetches all reports data from Zoho Creator.
   *
   * @param -.
   * @returns Array of all Zoho reports.
   */

  async getAllReportDetails() {
    const response = await axios.get<ZohoReportsResponse>(
      `${process.env.ZOHO_CREATOR_URL}/${ZohoUrlType.META}/${process.env.ZOHO_OWNER_NAME}/${process.env.ZOHO_APP_NAME}/reports`,
      {
        headers: {
          Authorization: `Zoho-oauthtoken ${this.auth.getToken()}`,
          Accept: 'application/json',
        },
      },
    );

    return response.data;
  }

  /**
   * Fetches form meta data from Zoho Creator.
   *
   * @param formName - The link of the form.
   * @returns Array of form meta data's.
   */

  async getFormMetaDetails(formName: string) {
    const response = await axios.get<ZohoFormResponse>(
      `${process.env.ZOHO_CREATOR_URL}/${ZohoUrlType.META}}/${process.env.ZOHO_OWNER_NAME}/${process.env.ZOHO_APP_NAME}/form/${formName}/fields`,
      {
        headers: {
          Authorization: `Zoho-oauthtoken ${this.auth.getToken()}`,
          Accept: 'application/json',
        },
      },
    );

    return response.data;
  }
}
