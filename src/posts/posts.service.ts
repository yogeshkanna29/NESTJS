import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma.service.js';
import { Post, Prisma } from '../generated/prisma/client.js';
import { CreatePostDto } from './dto/create-post.dto.js';
import { UpdatePostDto } from './dto/update-post.dto.js';
import type { FindPostsParams } from './types/post.types.js';

@Injectable()
export class PostsService {
  constructor(private readonly prisma: PrismaService) {}

  async findOne(id: number): Promise<Post> {
    const post = await this.prisma.post.findUnique({
      where: { id },
    });

    if (!post) {
      throw new NotFoundException('Post not found');
    }

    return post;
  }

  async findAll(params: FindPostsParams = {}): Promise<Post[]> {
    const { skip, take, cursor, where, orderBy } = params;

    return this.prisma.post.findMany({
      skip,
      take,
      cursor,
      where,
      orderBy,
    });
  }

  async create(createPostDto: CreatePostDto): Promise<Post> {
    const title = this.validateTitle(createPostDto.title);
    const authorEmail = this.validateEmail(createPostDto.authorEmail);
    const content = this.normalizeOptionalText(createPostDto.content);

    try {
      const createdPost: Post = await this.prisma.post.create({
        data: {
          title,
          content,
          published: createPostDto.published ?? false,
          author: {
            connect: { email: authorEmail },
          },
        },
      });

      return createdPost;
    } catch (error: unknown) {
      return this.handlePrismaError(error);
    }
  }

  async update(id: number, updatePostDto: UpdatePostDto): Promise<Post> {
    const data: Prisma.PostUpdateInput = {};

    if (updatePostDto.title !== undefined) {
      data.title = this.validateTitle(updatePostDto.title);
    }

    if (updatePostDto.content !== undefined) {
      data.content = this.normalizeOptionalText(updatePostDto.content);
    }

    if (updatePostDto.published !== undefined) {
      data.published = updatePostDto.published;
    }

    if (updatePostDto.authorEmail !== undefined) {
      data.author = {
        connect: { email: this.validateEmail(updatePostDto.authorEmail) },
      };
    }

    if (Object.keys(data).length === 0) {
      throw new BadRequestException('At least one field is required');
    }

    try {
      const updatedPost: Post = await this.prisma.post.update({
        where: { id },
        data,
      });

      return updatedPost;
    } catch (error: unknown) {
      return this.handlePrismaError(error);
    }
  }

  async publish(id: number): Promise<Post> {
    return this.update(id, { published: true });
  }

  async remove(id: number): Promise<Post> {
    try {
      const deletedPost: Post = await this.prisma.post.delete({
        where: { id },
      });

      return deletedPost;
    } catch (error: unknown) {
      return this.handlePrismaError(error);
    }
  }

  async post(where: Prisma.PostWhereUniqueInput): Promise<Post | null> {
    return this.prisma.post.findUnique({ where });
  }

  async posts(params: FindPostsParams = {}): Promise<Post[]> {
    return this.findAll(params);
  }

  async createPost(data: CreatePostDto): Promise<Post> {
    return this.create(data);
  }

  async updatePost(params: {
    where: Prisma.PostWhereUniqueInput;
    data: Prisma.PostUpdateInput;
  }): Promise<Post> {
    const { where, data } = params;

    try {
      const updatedPost: Post = await this.prisma.post.update({
        where,
        data,
      });

      return updatedPost;
    } catch (error: unknown) {
      return this.handlePrismaError(error);
    }
  }

  async deletePost(where: Prisma.PostWhereUniqueInput): Promise<Post> {
    try {
      const deletedPost: Post = await this.prisma.post.delete({ where });

      return deletedPost;
    } catch (error: unknown) {
      return this.handlePrismaError(error);
    }
  }

  private validateTitle(title: string): string {
    if (typeof title !== 'string' || title.trim().length === 0) {
      throw new BadRequestException('Title is required');
    }

    return title.trim();
  }

  private validateEmail(email: string): string {
    if (typeof email !== 'string' || email.trim().length === 0) {
      throw new BadRequestException('Author email is required');
    }

    const normalizedEmail = email.trim().toLowerCase();
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailPattern.test(normalizedEmail)) {
      throw new BadRequestException(
        'Author email must be a valid email address',
      );
    }

    return normalizedEmail;
  }

  private normalizeOptionalText(value?: string): string | undefined {
    if (value === undefined) {
      return undefined;
    }

    const trimmedValue = value.trim();
    return trimmedValue.length > 0 ? trimmedValue : undefined;
  }

  private handlePrismaError(error: unknown): never {
    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      if (error.code === 'P2002') {
        throw new ConflictException('Post already exists');
      }

      if (error.code === 'P2025') {
        throw new NotFoundException('Post or author not found');
      }
    }

    throw error;
  }
}
