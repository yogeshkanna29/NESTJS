import { Injectable } from '@nestjs/common';
import axios from 'axios';
import { ZohoAuthService } from './zoho-auth.service';
import {
  ZohoFormResponse,
  ZohoReportResponse,
  ZohoReportsResponse,
} from './dto/zoho.type';

@Injectable()
export class ZohoApiService {
  constructor(private readonly auth: ZohoAuthService) {}

  async getReportData(reportName: string) {
    const allRecords: Record<string, unknown>[] = [];
    let lastId: string | null = null;
    const batchSize = 200;

    while (true) {
      const params: Record<string, string | number> = {
        max_records: batchSize,
      };

      if (lastId) {
        params.criteria = `(ID > ${lastId})`;
      }

      const response = await axios.get<ZohoReportResponse>(
        `https://www.zohoapis.in/creator/v2.1/data/${process.env.ZOHO_OWNER_NAME}/${process.env.ZOHO_APP_NAME}/report/${reportName}`,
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
        `Fetched ${records?.length} records. Total: ${
          allRecords.length + records?.length
        }`,
      );

      if (records?.length === 0) {
        break;
      }

      allRecords.push(...records);

      if (records.length < batchSize) {
        break;
      }

      lastId = String(records[records.length - 1].ID);

      // Small delay to avoid hitting API limits
      await new Promise((resolve) => setTimeout(resolve, 500));
    }

    return allRecords;
  }

  async getReportDetails() {
    const response = await axios.get<ZohoReportsResponse>(
      `https://www.zohoapis.in/creator/v2.1/meta/${process.env.ZOHO_OWNER_NAME}/${process.env.ZOHO_APP_NAME}/reports`,
      {
        headers: {
          Authorization: `Zoho-oauthtoken ${this.auth.getToken()}`,
          Accept: 'application/json',
        },
      },
    );

    return response.data;
  }

  async getFormMetaDetails(formName: string) {
    const response = await axios.get<ZohoFormResponse>(
      `https://www.zohoapis.in/creator/v2.1/meta/${process.env.ZOHO_OWNER_NAME}/${process.env.ZOHO_APP_NAME}/form/${formName}/fields`,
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
