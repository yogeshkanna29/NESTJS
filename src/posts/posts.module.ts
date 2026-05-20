import { Module } from '@nestjs/common';
import { PrismaService } from '../prisma.service.js';
import { PostsService } from './posts.service.js';
import { PostsController } from './posts.controller.js';

@Module({
  controllers: [PostsController],
  providers: [PrismaService, PostsService],
  exports: [PostsService],
})
export class PostsModule {}
