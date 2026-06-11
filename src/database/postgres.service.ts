import { Injectable, OnModuleInit } from '@nestjs/common';
import { Client } from 'pg';
import {
  TableDropAll,
  TableExistsRow,
  TableGetAllRow,
} from './dto/postgres.type';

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
    const result = await this.client.query<TableExistsRow>(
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
    allMetas: Record<string, any>[],
  ): Promise<boolean> {
    if (!records.length) {
      console.log(`No records found for ${tableName}`);
      return false;
    }

    if (!allMetas.length) {
      console.log(`No form meta details found for ${tableName}`);
      return false;
    }

    const exists = await this.tableExists(tableName);

    if (exists) {
      return false;
    }

    const zohoTypeMap: Record<number, string> = {
      1: 'VARCHAR(255)', // Single Line
      2: 'TEXT', // Multi Line
      3: 'VARCHAR(255)', // Email
      4: 'TEXT', // Rich Text
      5: 'INTEGER', // Number
      6: 'NUMERIC(18,6)', // Decimal
      7: 'NUMERIC(5,2)', // Percent
      8: 'NUMERIC(18,2)', // Currency
      9: 'BIGSERIAL', // Auto Number
      10: 'DATE', // Date
      11: 'TIMESTAMP', // Date-time
      12: 'VARCHAR(255)', // Dropdown / Lookup
      13: 'VARCHAR(255)', // Radio
      14: 'TEXT[]', // Multi Select
      15: 'BOOLEAN', // Checkbox
      16: 'BOOLEAN', // Decision Box
      17: 'TEXT', // URL
      18: 'TEXT', // Image
      19: 'TEXT', // File Upload
      20: 'TEXT', // Formula
      21: 'JSONB', // Subform
      22: 'JSONB', // Zoho CRM
      23: 'TEXT', // Zoho CRM Link
      24: 'TEXT', // Add Notes
      25: 'TEXT', // Signature
      26: 'INTEGER', // Users
      27: 'VARCHAR(20)', // Phone
      29: 'JSONB', // Name
      30: 'JSONB', // Address
      31: 'JSONB', // Integration
      32: 'TEXT', // Audio
      33: 'TEXT', // Video
      34: 'TIME', // Time
      35: 'JSONB', // OCR
      36: 'JSONB', // Object Detection
      37: 'JSONB', // Keyword Extraction
      38: 'JSONB', // Sentiment Analysis
      39: 'JSONB', // Prediction
    };

    const sample = records[0];

    const columns = Object.keys(sample)
      .filter((key) => {
        // Skip 'id' or 'ID' as they will be replaced with auto-increment primary key
        const normalized = key.toLowerCase().replace(/[^a-z0-9_]/g, '_');
        return normalized !== 'id';
      })
      .map((key) => {
        const columnName = key.toLowerCase().replace(/[^a-z0-9_]/g, '_');

        // find metadata matching field
        const meta = allMetas.find(
          (item) => item.link_name?.toLowerCase() === key.toLowerCase(),
        );

        let postgresType = 'TEXT';
        let constraints = '';

        if (meta) {
          postgresType = zohoTypeMap[meta.type] || 'TEXT';

          // Add NOT NULL constraint if field is unique
          if (meta.unique) {
            constraints += ' NOT NULL';
          }
        }

        return `"${columnName}" ${postgresType}${constraints}`;
      })
      .join(',\n');

    const query = `
    CREATE TABLE "${tableName}" (
      id SERIAL PRIMARY KEY,
      ${columns}${columns ? ',' : ''}
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
  `;

    await this.client.query(query);

    return true;
  }

  async insertRecords(tableName: string, records: Record<string, any>[]) {
    for (const record of records) {
      const columns = Object.keys(record)
        .filter((key) => {
          // Skip 'id' or 'ID' as it's auto-generated
          const normalized = key.toLowerCase().replace(/[^a-z0-9_]/g, '_');
          return normalized !== 'id';
        })
        .map((key) => `"${key.toLowerCase().replace(/[^a-z0-9_]/g, '_')}"`);
      const values = Object.keys(record)
        .filter((key) => {
          const normalized = key.toLowerCase().replace(/[^a-z0-9_]/g, '_');
          return normalized !== 'id';
        })
        .map((key) => {
          const value = record[key];

          // empty values -> NULL
          if (value === '' || value === undefined || value === null) {
            return null;
          }

          // JS array -> PostgreSQL TEXT[]
          if (Array.isArray(value)) {
            return `{${value
              .map((item) => {
                if (item === null || item === undefined) return 'NULL';
                return `"${String(item).replace(/"/g, '\\"')}"`;
              })
              .join(',')}}`;
          }

          // object -> JSONB
          if (typeof value === 'object') {
            return JSON.stringify(value);
          }

          // string values that look like booleans
          if (typeof value === 'string') {
            const lower = value.toLowerCase();
            if (
              lower === 'true' ||
              lower === 'false' ||
              lower === 'yes' ||
              lower === 'no'
            ) {
              return lower === 'true' || lower === 'yes' ? true : false;
            }
          }

          // numeric strings
          if (
            typeof value === 'string' &&
            !isNaN(Number(value)) &&
            value.trim() !== ''
          ) {
            return Number(value);
          }

          return value;
        });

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
    const result = await this.client.query<TableDropAll>(`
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

  async dropTable(tableName: string): Promise<void> {
    await this.client.query(`DROP TABLE IF EXISTS "${tableName}" CASCADE`);

    console.log(`Dropped table: ${tableName}`);
  }

  async getAllTables(): Promise<string[]> {
    const result = await this.client.query<TableGetAllRow>(`
      SELECT table_name
      FROM information_schema.tables
      WHERE table_schema = 'public'
      ORDER BY table_name
    `);

    return result.rows.map((row) => row.table_name);
  }

  // fieldTypes = [
  //   { name: 'Single Line', id: 1 },
  //   { name: 'Multi Line', id: 2 },
  //   { name: 'Email', id: 3 },
  //   { name: 'Rich Text', id: 4 },
  //   { name: 'Number', id: 5 },
  //   { name: 'Decimal', id: 6 },
  //   { name: 'Percent', id: 7 },
  //   { name: 'Currency', id: 8 },
  //   { name: 'Auto Number', id: 9 },
  //   { name: 'Date', id: 10 },
  //   { name: 'Date-time', id: 11 },
  //   { name: 'Drop Down', id: 12 },
  //   { name: 'Radio', id: 13 },
  //   { name: 'Multi Select', id: 14 },
  //   { name: 'Checkbox', id: 15 },
  //   { name: 'Lookup', id: [12, 13, 14, 15] },
  //   { name: 'Decision Box', id: 16 },
  //   { name: 'URL', id: 17 },
  //   { name: 'Image', id: 18 },
  //   { name: 'File Upload', id: 19 },
  //   { name: 'Formula', id: 20 },
  //   { name: 'Subform', id: 21 },
  //   { name: 'Zoho CRM', id: 22 },
  //   { name: 'Zoho CRM Link', id: 23 },
  //   { name: 'Add Notes', id: 24 },
  //   { name: 'Signature', id: 25 },
  //   { name: 'Users', id: 26 },
  //   { name: 'Phone', id: 27 },
  //   { name: 'Name', id: 29 },
  //   { name: 'Address', id: 30 },
  //   { name: 'Integration', id: 31 },
  //   { name: 'Audio', id: 32 },
  //   { name: 'Video', id: 33 },
  //   { name: 'Time', id: 34 },
  //   { name: 'OCR', id: 35 },
  //   { name: 'Object Detection', id: 36 },
  //   { name: 'Keyword Extraction', id: 37 },
  //   { name: 'Sentiment Analysis', id: 38 },
  //   { name: 'Prediction', id: 39 },
  // ];

  // fieldTypesOnly = [
  //   'Single Line',
  //   'Multi Line',
  //   'Email',
  //   'Rich Text',
  //   'Number',
  //   'Decimal',
  //   'Percent',
  //   'Currency',
  //   'Auto Number',
  //   'Date',
  //   'Date-time',
  //   'Drop Down',
  //   'Radio',
  //   'Multi Select',
  //   'Checkbox',
  //   'Lookup',
  //   'Decision Box',
  //   'URL',
  //   'Image',
  //   'File Upload',
  //   'Formula',
  //   'Subform',
  //   'Zoho CRM',
  //   'Zoho CRM Link',
  //   'Add Notes',
  //   'Signature',
  //   'Users',
  //   'Phone',
  //   'Name',
  //   'Address',
  //   'Integration',
  //   'Audio',
  //   'Video',
  //   'Time',
  //   'OCR',
  //   'Object Detection',
  //   'Keyword Extraction',
  //   'Sentiment Analysis',
  //   'Prediction',
  // ];
}
