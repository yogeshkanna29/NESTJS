import { Injectable } from '@nestjs/common';
import axios, { AxiosResponse } from 'axios';
import { ZohoAuthService } from './zoho-auth.service';
import {
  ZohoFormResponse,
  ZohoRecord,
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

  async getReportData(reportName: string): Promise<ZohoRecord[]> {
    const allRecords: ZohoRecord[] = [];
    let recordCursor: string | null = null;

    const url = `${process.env.ZOHO_CREATOR_URL}/${ZohoUrlType.DATA}/${process.env.ZOHO_OWNER_NAME}/${process.env.ZOHO_APP_NAME}/report/${reportName}`;

    while (true) {
      const headers: Record<string, string> = {
        Authorization: `Zoho-oauthtoken ${this.auth.getToken()}`,
        Accept: 'application/json',
      };

      if (recordCursor) {
        headers['record_cursor'] = recordCursor;
      }

      const response: AxiosResponse<ZohoReportResponse> =
        await axios.get<ZohoReportResponse>(url, {
          params: {
            max_records: 1000,
          },
          headers,
        });

      const records: ZohoRecord[] = response.data?.data ?? [];

      console.log(
        `Fetched ${records.length} records. Total: ${
          allRecords.length + records.length
        }`,
      );

      if (records.length === 0) {
        break;
      }

      allRecords.push(...records);

      // Log once to verify exact header name
      // console.log('Response Headers:', response.headers);

      const nextCursor =
        (response.headers['record_cursor'] as string | undefined) ??
        (response.headers['record-cursor'] as string | undefined) ??
        null;

      if (!nextCursor) {
        console.log('No more cursor found. Pagination complete.');
        break;
      }

      recordCursor = nextCursor;

      await new Promise<void>((resolve) => setTimeout(resolve, 300));
    }

    console.log(
      `Completed fetching ${reportName}. Total records: ${allRecords.length}`,
    );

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
