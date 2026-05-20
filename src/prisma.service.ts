import { Injectable } from '@nestjs/common';
import {
  Prisma,
  PrismaClient,
  type PrismaClient as PrismaClientType,
} from './generated/prisma/client.js';
import { PrismaPg } from '@prisma/adapter-pg';
import 'dotenv/config';

const TypedPrismaClient = PrismaClient as unknown as new (
  options: Prisma.PrismaClientOptions,
) => PrismaClientType;

@Injectable()
export class PrismaService extends TypedPrismaClient {
  declare readonly post: Prisma.PostDelegate;
  declare readonly user: Prisma.UserDelegate;

  constructor() {
    if (!process.env.DATABASE_URL) {
      throw new Error('DATABASE_URL is not set');
    }

    const adapter = new PrismaPg({
      connectionString: process.env.DATABASE_URL,
    });
    super({ adapter });
  }
}
