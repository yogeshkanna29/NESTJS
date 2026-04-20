import { Prisma } from '@prisma/client';

export class CreateNotificationDto {
  userId: number;
  type: string;
  title: string;
  message: string;
  data?: Prisma.InputJsonValue;
}
