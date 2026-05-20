import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import type { CreatePostInput } from '../types/post.types.js';

export class CreatePostDto implements CreatePostInput {
  @ApiProperty({ example: 'Hello Prisma' })
  title: string;

  @ApiPropertyOptional({ example: 'This is my first post.' })
  content?: string;

  @ApiPropertyOptional({ example: false, default: false })
  published?: boolean;

  @ApiProperty({ example: 'alice@prisma.io' })
  authorEmail: string;
}
