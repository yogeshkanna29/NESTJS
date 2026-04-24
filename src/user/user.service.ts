import { Injectable } from '@nestjs/common';
import {
  users,
  notifications,
  notification_recipients,
  email_queue,
  Prisma,
} from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { EmailService } from 'src/email/email.service';
import { EMAIL_STATUS } from 'src/email/email.types';

@Injectable()
export class UserService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly emailService: EmailService,
  ) {}

  async getUsers(): Promise<users[]> {
    return this.prisma.users.findMany({
      orderBy: { created_at: 'asc' },
    });
  }

  async getUserByEmail(email: string): Promise<users | null> {
    return this.prisma.users.findUnique({
      where: { email },
    });
  }

  async getNotifications(): Promise<notifications[]> {
    return this.prisma.notifications.findMany();
  }

  async getNotificationRecipients(): Promise<notification_recipients[]> {
    return this.prisma.notification_recipients.findMany();
  }

  async createUser(data: Prisma.usersCreateInput): Promise<users> {
    const user = await this.prisma.users.create({ data });
    await this.emailService.queueWelcomeEmail(user.email, user.id);
    return user;
  }

  async updateUser(id: bigint, data: Prisma.usersUpdateInput): Promise<users> {
    return this.prisma.users.update({
      where: { id },
      data,
    });
  }

  async deleteUser(id: bigint): Promise<users> {
    return this.prisma.users.delete({
      where: { id },
    });
  }

  async getEmailQueue(): Promise<email_queue[]> {
    return this.prisma.email_queue.findMany({
      orderBy: { created_at: 'desc' },
    });
  }

  async createEmailQueue(): Promise<email_queue> {
    const data: Prisma.email_queueCreateInput = {
      user_id: 12,
      to_email: 'yogeshkannasj@machinemaze.com',
      subject: 'Hello new',
      body: 'Hi messages new',
      status: EMAIL_STATUS.pending,
      retries: 0,
      created_at: new Date(),
      sent_at: new Date(),
    };

    return this.prisma.email_queue.create({ data });
  }

  async getEntireDatabase() {
    const tablesResult = await this.prisma.$queryRaw<
      Array<{ tablename: string }>
    >`SELECT tablename FROM pg_tables WHERE schemaname = 'public'`;

    const dbData: Record<string, unknown[]> = {};

    for (const { tablename } of tablesResult) {
      dbData[tablename] = await this.prisma.$queryRawUnsafe<unknown[]>(
        `SELECT * FROM "${tablename}"`,
      );
    }

    return {
      success: true,
      data: dbData,
    };
  }

  async getAllTables() {
    const tables = await this.prisma.$queryRaw<
      Array<{ tablename: string }>
    >`SELECT tablename FROM pg_tables WHERE schemaname = 'public'`;

    return {
      success: true,
      data: tables.map((t) => t.tablename),
    };
  }

  async getTableDetails(tableName: string) {
    // Validate table
    const tables = await this.prisma.$queryRaw<
      Array<{ tablename: string }>
    >`SELECT tablename FROM pg_tables WHERE schemaname = 'public'`;

    if (!tables.map((t) => t.tablename).includes(tableName)) {
      throw new Error('Invalid table name');
    }

    // Get columns
    const columns = await this.prisma.$queryRaw<
      Array<{ column_name: string; data_type: string }>
    >`
    SELECT column_name, data_type
    FROM information_schema.columns
    WHERE table_name = ${tableName}
  `;

    // Get data
    const data = await this.prisma.$queryRawUnsafe(
      `SELECT * FROM "${tableName}"`,
    );

    return {
      success: true,
      table: tableName,
      columns,
      data,
    };
  }

  async getTableData(tableName: string) {
    // Step 1: validate table exists
    const tables = await this.prisma.$queryRaw<
      Array<{ tablename: string }>
    >`SELECT tablename FROM pg_tables WHERE schemaname = 'public'`;

    const validTables = tables.map((t) => t.tablename);

    if (!validTables.includes(tableName)) {
      throw new Error('Invalid table name');
    }

    // Step 2: fetch data
    const data = await this.prisma.$queryRawUnsafe(
      `SELECT * FROM "${tableName}"`,
    );

    return {
      success: true,
      table: tableName,
      data,
    };
  }

  async getTableColumns(tableName: string) {
    const columns = await this.prisma.$queryRaw<
      Array<{ column_name: string; data_type: string }>
    >`
    SELECT column_name, data_type
    FROM information_schema.columns
    WHERE table_name = ${tableName}
  `;

    return {
      success: true,
      table: tableName,
      columns,
    };
  }
}
