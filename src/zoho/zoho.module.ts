import { Module } from '@nestjs/common';

import { ZohoAuthService } from './zoho-auth.service';
import { ZohoApiService } from './zoho-api.service';

@Module({
  providers: [ZohoAuthService, ZohoApiService],
  exports: [ZohoAuthService, ZohoApiService],
})
export class ZohoModule {}
