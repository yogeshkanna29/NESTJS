import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import * as bcrypt from 'bcryptjs';
import { JwtService } from '@nestjs/jwt';
import { EmailService } from 'src/email/email.service';

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
    private readonly emailService: EmailService,
  ) {}

  async getUserByEmail(email: string) {
    return this.prisma.users.findUnique({ where: { email } });
  }

  async login(email: string, password: string) {
    const user = await this.getUserByEmail(email);

    if (!user) throw new UnauthorizedException('User not found');

    const ok = await bcrypt.compare(password, user.password as string);

    if (!ok) throw new UnauthorizedException('Invalid credentials');

    // GENERATE JWT TOKEN HERE
    const token = this.jwtService.sign({
      userId: user.id,
      email: user.email,
    });

    return {
      access_token: token,
      id: user.id,
      name: user.name,
      email: user.email,
    };
  }

  async register(name: string, email: string, password: string) {
    const exists = await this.getUserByEmail(email);

    if (exists) throw new UnauthorizedException('User already exists');

    const hashed = await bcrypt.hash(password, 10);

    const user = await this.prisma.users.create({
      data: { name, email, password: hashed },
    });

    await this.emailService.queueWelcomeEmail(user.email, user.id);

    // GENERATE JWT TOKEN HERE
    const token = this.jwtService.sign({
      userId: user.id,
      email: user.email,
    });

    return {
      access_token: token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
      },
    };
  }
}
