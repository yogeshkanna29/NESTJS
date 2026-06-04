import { Injectable, OnModuleInit } from '@nestjs/common';
import { Client } from 'pg';

@Injectable()
export class PostgresService implements OnModuleInit {
  private client: Client;

  async onModuleInit() {
    this.client = new Client({
      host: process.env.POSTGRES_HOST,
      port: Number(process.env.POSTGRES_PORT),
      database: process.env.POSTGRES_DB,
      user: process.env.POSTGRES_USER,
      password: process.env.POSTGRES_PASSWORD,
    });

    await this.client.connect();

    console.log('Postgres Connected');
  }

  async query(query: string, values: any[] = []) {
    return this.client.query(query, values);
  }
}
