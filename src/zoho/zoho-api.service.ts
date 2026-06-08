import { Injectable } from '@nestjs/common';

import axios from 'axios';

import { ZohoAuthService } from './zoho-auth.service';

@Injectable()
export class ZohoApiService {
  constructor(private readonly auth: ZohoAuthService) {}

  async getReportData(reportName: string) {
    const response = await axios.get(
      `https://creator.zoho.in/api/v2/${process.env.ZOHO_OWNER_NAME}/${process.env.ZOHO_APP_NAME}/report/${reportName}`,
      {
        headers: {
          Authorization: `Zoho-oauthtoken ${this.auth.getToken()}`,
        },
      },
    );

    return response.data;
  }

  async getReportDetails() {
    const response = await axios.get(
      `https://creator.zoho.in/api/v2/${process.env.ZOHO_OWNER_NAME}/${process.env.ZOHO_APP_NAME}/reports`,
      {
        headers: {
          Authorization: `Zoho-oauthtoken ${this.auth.getToken()}`,
        },
      },
    );

    return response.data;
  }

  async getReportMetaDetails(formName: string) {
    const response = await axios.get(
      `https://creator.zoho.in/api/v2/${process.env.ZOHO_OWNER_NAME}/${process.env.ZOHO_APP_NAME}/form/${formName}/fields`,
      {
        headers: {
          Authorization: `Zoho-oauthtoken ${this.auth.getToken()}`,
        },
      },
    );

    return response.data;
  }
}
