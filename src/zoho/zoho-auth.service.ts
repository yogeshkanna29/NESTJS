import { Injectable, OnModuleInit } from '@nestjs/common';
import axios from 'axios';

@Injectable()
export class ZohoAuthService implements OnModuleInit {
  private accessToken = '';

  async onModuleInit() {
    await this.refreshToken();
  }

  async refreshToken() {
    const response = await axios.post(
      'https://accounts.zoho.in/oauth/v2/token',
      null,
      {
        params: {
          refresh_token: process.env.ZOHO_REFRESH_TOKEN,
          client_id: process.env.ZOHO_CLIENT_ID,
          client_secret: process.env.ZOHO_CLIENT_SECRET,
          grant_type: 'refresh_token',
        },
      },
    );

    this.accessToken = response.data.access_token;

    console.log('Zoho Token Updated');
  }

  getToken() {
    return this.accessToken;
  }
}
