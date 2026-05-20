import type { Prisma } from '../../generated/prisma/client.js';

export type CreatePostInput = {
  title: string;
  content?: string;
  published?: boolean;
  authorEmail: string;
};

export type UpdatePostInput = Partial<CreatePostInput>;

export type FindPostsParams = {
  skip?: number;
  take?: number;
  cursor?: Prisma.PostWhereUniqueInput;
  where?: Prisma.PostWhereInput;
  orderBy?: Prisma.PostOrderByWithRelationInput;
};
