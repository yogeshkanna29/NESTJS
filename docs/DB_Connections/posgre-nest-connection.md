## 

1. Install Prisma + Dependencies

npm install prisma --save-dev
npm install @prisma/client

2. Initialize Prisma

npx prisma init

👉 This creates:
prisma/
  schema.prisma
.env

3. Setup PostgreSQL Connection

Open .env file:

DATABASE_URL="postgresql://USERNAME:PASSWORD@localhost:5432/DB_NAME"

4. Configure Prisma Schema

prisma/schema.prisma

generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

model User {
  id        BigInt   @id @default(autoincrement())
  email     String   @unique
  name      String
  role      String?
  createdAt DateTime @default(now())
}

5. Run Migration (Create Tables)

npx prisma migrate dev --name init

6. Generate Prisma Client (if needed)

npx prisma generate

7. Create Prisma Service in NestJS

src/prisma/prisma.service.ts

import { Injectable, OnModuleInit } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';

@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit {
  async onModuleInit() {
    await this.$connect();
  }
}

8. Create Prisma Module

src/prisma/prisma.module.ts

import { Module } from '@nestjs/common';
import { PrismaService } from './prisma.service';

@Module({
  providers: [PrismaService],
  exports: [PrismaService],
})
export class PrismaModule {}

9. Import PrismaModule

app.module.ts

import { PrismaModule } from './prisma/prisma.module';

@Module({
  imports: [PrismaModule],
})
export class AppModule {}




npx prisma migrate reset

npx prisma studio


user.controller.ts

import { Controller, Get, Post } from '@nestjs/common';
import { UserService } from './user.service';

@Controller('users') // 👉 route prefix
export class UserController {
  constructor(private readonly userService: UserService) {}

  @Get()
  getUsers() {
    return this.userService.getUsers();
  }

  @Post()
  createUser() {
    return this.userService.createUser();
  }
}

Service

import { Injectable } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';

@Injectable()
export class UserService {
  constructor(private prisma: PrismaService) {}

  async getUsers() {
    return this.prisma.user.findMany();
  }

  async createUser() {
    return this.prisma.user.create({
      data: {
        email: "test@gmail.com",
        name: "Yogesh",
      },
    });
  }
}

Module

import { Module } from '@nestjs/common';
import { UserController } from './user.controller';
import { UserService } from './user.service';

@Module({
  controllers: [UserController],
  providers: [UserService],
})
export class UserModule {}

npx prisma db pull

npx prisma generate

npx prisma studio

npm run start:dev

DATABASE_URL="postgresql://postgres:1994@localhost:5432/postgres"

npx prisma db pull --verbose

npx prisma db pull --schema=prisma/schema.prisma


rm -rf node_modules/.prisma
rm -rf node_modules/@prisma/client
npm install
