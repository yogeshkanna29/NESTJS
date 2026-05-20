import type { Prisma } from '../../generated/prisma/client.js';

export type CreateUserInput = {
  name: string;
  email: string;
};

export type UpdateUserInput = Partial<CreateUserInput>;

export type FindUsersParams = {
  skip?: number;
  take?: number;
  cursor?: Prisma.UserWhereUniqueInput;
  where?: Prisma.UserWhereInput;
  orderBy?: Prisma.UserOrderByWithRelationInput;
};
