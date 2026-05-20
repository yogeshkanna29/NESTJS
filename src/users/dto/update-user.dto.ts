import { PartialType } from '@nestjs/swagger';
import { CreateUserDto } from './create-user.dto.js';
import type { UpdateUserInput } from '../types/user.types.js';

export class UpdateUserDto
  extends PartialType(CreateUserDto)
  implements UpdateUserInput {}
