import { Injectable, OnModuleInit } from '@nestjs/common';
import { Client } from 'pg';

@Injectable()
export class PostgresService implements OnModuleInit {
  private client!: Client;

  async onModuleInit(): Promise<void> {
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

  async tableExists(tableName: string): Promise<boolean> {
    const result = await this.client.query(
      `
      SELECT EXISTS (
        SELECT 1
        FROM information_schema.tables
        WHERE table_schema = 'public'
          AND table_name = $1
      )
      `,
      [tableName],
    );

    return result.rows[0].exists;
  }

  async createTableIfNotExists(tableName: string): Promise<boolean> {
    const exists = await this.tableExists(tableName);

    if (exists) {
      return false;
    }

    await this.client.query(`
      CREATE TABLE "${tableName}" (
        id SERIAL PRIMARY KEY,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    return true;
  }

  async createTableFromData(
    tableName: string,
    records: Record<string, any>[],
  ): Promise<boolean> {
    if (!records.length) {
      console.log(`No records found for ${tableName}`);
      return false;
    }

    const exists = await this.tableExists(tableName);

    if (exists) {
      return false;
    }

    const sample = records[0];

    const columns = Object.keys(sample)
      .map((key) => {
        const columnName = key.toLowerCase().replace(/[^a-z0-9_]/g, '_');

        return `"${columnName}" TEXT`;
      })
      .join(',\n');

    const query = `
    CREATE TABLE "${tableName}" (
      ${columns}
    )
  `;

    await this.client.query(query);

    return true;
  }

  async insertRecords(tableName: string, records: Record<string, any>[]) {
    for (const record of records) {
      const columns = Object.keys(record).map(
        (key) => `"${key.toLowerCase().replace(/[^a-z0-9_]/g, '_')}"`,
      );

      const values = Object.values(record);

      const placeholders = values.map((_, i) => `$${i + 1}`);

      await this.client.query(
        `
      INSERT INTO "${tableName}"
      (${columns.join(',')})
      VALUES (${placeholders.join(',')})
      `,
        values,
      );
    }
  }

  async dropAllTables(): Promise<void> {
    const result = await this.client.query(`
    SELECT tablename
    FROM pg_tables
    WHERE schemaname = 'public'
  `);

    for (const row of result.rows) {
      const tableName = row.tablename;

      await this.client.query(`DROP TABLE IF EXISTS "${tableName}" CASCADE`);

      console.log(`Dropped table: ${tableName}`);
    }

    console.log('All tables dropped successfully');
  }

  async getAllTables(): Promise<string[]> {
    const result = await this.client.query(`
      SELECT table_name
      FROM information_schema.tables
      WHERE table_schema = 'public'
      ORDER BY table_name
    `);

    return result.rows.map((row) => row.table_name);
  }
}
