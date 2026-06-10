import { Injectable, OnModuleInit } from '@nestjs/common';
import axios from 'axios';
import { ZohoAccessTokenResponse } from './dto/zoho.type';

@Injectable()
export class ZohoAuthService implements OnModuleInit {
  private accessToken = '';

  async onModuleInit() {
    await this.refreshToken();
  }

  /**
   * Refreshes the Zoho access token.
   *
   * @param refreshToken - The refresh token received from Zoho.
   * @param clientId - The client id received from Zoho.
   * @param clientSecret - The client secret received from Zoho.
   * @param grantType - The grant type as refresh_token.
   * @returns The new access token.
   * @throws Error when the token refresh request fails.
   */

  async refreshToken() {
    const response = await axios.post<ZohoAccessTokenResponse>(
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

  /**
   * Fetch the Zoho access token
   *
   * @param -
   * @returns The updated access token
   */

  getToken() {
    return this.accessToken;
  }
}
