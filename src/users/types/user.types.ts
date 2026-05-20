import type { Prisma } from '../../generated/prisma/client.js';

export type CreateUserInput = {
  name: string;
  email: string;
};

export type UpdateUserInput = Partial<CreateUserInput>;

export type FindUserArgs = Prisma.UserFindUniqueArgs;

export type FindUsersArgs = Prisma.UserFindManyArgs;

export type CreateUserArgs = Prisma.UserCreateArgs;

export type UpdateUserArgs = Prisma.UserUpdateArgs;

export type DeleteUserArgs = Prisma.UserDeleteArgs;
