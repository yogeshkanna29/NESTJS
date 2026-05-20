import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma.service.js';
import { User, Prisma } from '../generated/prisma/client.js';
import { CreateUserDto } from './dto/create-user.dto.js';
import { UpdateUserDto } from './dto/update-user.dto.js';
import type {
  CreateUserArgs,
  DeleteUserArgs,
  FindUserArgs,
  FindUsersArgs,
  UpdateUserArgs,
} from './types/user.types.js';

@Injectable()
export class UsersService {
  constructor(private readonly prisma: PrismaService) {}

  async findOne(args: FindUserArgs): Promise<User> {
    const user = await this.prisma.user.findUnique(args);

    if (!user) {
      throw new NotFoundException('User not found');
    }

    return user;
  }

  async findAll(args: FindUsersArgs = {}): Promise<User[]> {
    return this.prisma.user.findMany(args);
  }

  async create(createUserDto: CreateUserDto): Promise<User> {
    const email = this.validateEmail(createUserDto.email);
    const name = this.validateName(createUserDto.name);
    const args: CreateUserArgs = {
      data: {
        name,
        email,
      },
    };

    try {
      const createdUser: User = await this.prisma.user.create(args);

      return createdUser;
    } catch (error: unknown) {
      return this.handlePrismaError(error);
    }
  }

  async update(id: number, updateUserDto: UpdateUserDto): Promise<User> {
    const data: Prisma.UserUpdateInput = {};

    if (updateUserDto.email !== undefined) {
      data.email = this.validateEmail(updateUserDto.email);
    }

    if (updateUserDto.name !== undefined) {
      data.name = this.validateName(updateUserDto.name);
    }

    if (Object.keys(data).length === 0) {
      throw new BadRequestException('At least one field is required');
    }

    const args: UpdateUserArgs = {
      where: { id },
      data,
    };

    try {
      const updatedUser: User = await this.prisma.user.update(args);

      return updatedUser;
    } catch (error: unknown) {
      return this.handlePrismaError(error);
    }
  }

  async remove(id: number): Promise<User> {
    const args: DeleteUserArgs = {
      where: { id },
    };

    try {
      const deletedUser: User = await this.prisma.user.delete(args);

      return deletedUser;
    } catch (error: unknown) {
      return this.handlePrismaError(error);
    }
  }

  private validateName(name: string): string {
    if (typeof name !== 'string' || name.trim().length === 0) {
      throw new BadRequestException('Name is required');
    }

    return name.trim();
  }

  private validateEmail(email: string): string {
    if (typeof email !== 'string' || email.trim().length === 0) {
      throw new BadRequestException('Email is required');
    }

    const normalizedEmail = email.trim().toLowerCase();
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailPattern.test(normalizedEmail)) {
      throw new BadRequestException('Email must be a valid email address');
    }

    return normalizedEmail;
  }

  private handlePrismaError(error: unknown): never {
    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      if (error.code === 'P2002') {
        throw new ConflictException('Email already exists');
      }

      if (error.code === 'P2025') {
        throw new NotFoundException('User not found');
      }
    }

    throw error;
  }
}
