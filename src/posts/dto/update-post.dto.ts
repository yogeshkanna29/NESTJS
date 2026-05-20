import { PartialType } from '@nestjs/swagger';
import { CreatePostDto } from './create-post.dto.js';
import type { UpdatePostInput } from '../types/post.types.js';

export class UpdatePostDto
  extends PartialType(CreatePostDto)
  implements UpdatePostInput {}
