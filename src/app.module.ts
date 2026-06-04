import { Module } from '@nestjs/common';
import { ScheduleModule } from '@nestjs/schedule';
import { ZohoModule } from './zoho/zoho.module';
import { DatabaseModule } from './database/database.module';
import { MigrationModule } from './migration/migration.module';
import { ConfigModule } from '@nestjs/config';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    ScheduleModule.forRoot(),
    DatabaseModule,
    ZohoModule,
    MigrationModule,
  ],
})
export class AppModule {}
