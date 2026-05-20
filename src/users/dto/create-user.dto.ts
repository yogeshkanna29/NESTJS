import { ApiProperty } from '@nestjs/swagger';
import type { CreateUserInput } from '../types/user.types.js';

export class CreateUserDto implements CreateUserInput {
  @ApiProperty({ example: 'Alice' })
  name: string;

  @ApiProperty({ example: 'alice@prisma.io' })
  email: string;
}
