import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Put,
  UseGuards,
} from '@nestjs/common';
import { UserService } from './user.service';
import * as bcrypt from 'bcryptjs';
import { JwtAuthGuard } from 'src/auth/jwt-auth.guard';
import { Request } from '@nestjs/common';

@Controller('users')
export class UserController {
  constructor(private readonly userService: UserService) {}

  @Post('register')
  async registerUser(
    @Body() body: { name: string; email: string; password: string },
  ) {
    try {
      const hashedPassword = await bcrypt.hash(body.password, 10);

      const user = await this.userService.createUser({
        password: hashedPassword,
        name: body.name || 'NA',
        email: body.email || 'NA',
      });

      return {
        success: true,
        message: 'User registered successfully',
        data: user,
      };
    } catch (error: unknown) {
      return {
        success: false,
        message: 'Registration failed',
        error: (error as Error).message,
      };
    }
  }

  @Post('login')
  async loginUser(@Body() body: { email: string; password: string }) {
    try {
      const user = await this.userService.getUserByEmail(body.email);

      if (!user) {
        return {
          success: false,
          message: 'User not found',
        };
      }

      const isPasswordValid = await bcrypt.compare(
        body.password,
        user.password as string,
      );

      if (!isPasswordValid) {
        return {
          success: false,
          message: 'Invalid credentials',
        };
      }

      return {
        success: true,
        message: 'Login successful',
        data: {
          id: user.id,
          name: user.name,
          email: user.email,
        },
      };
    } catch (error: unknown) {
      return {
        success: false,
        message: 'Login failed',
        error: (error as Error).message,
      };
    }
  }

  @Get('get')
  getUsers() {
    return this.userService.getUsers();
  }

  @UseGuards(JwtAuthGuard)
  @Get('profile')
  getProfile(@Request() req) {
    return {
      success: true,
      user: req.user,
    };
  }

  @Get('notifications')
  getNotifications() {
    return this.userService.getNotifications();
  }

  @Get('notification-recipients')
  getNotificationRecipients() {
    return this.userService.getNotificationRecipients();
  }

  @Post('create')
  createUser(@Body() body: any) {
    return this.userService.createUser(body);
  }

  @Put('update/:id')
  updateUser(@Param('id') id: string, @Body() body: any) {
    return this.userService.updateUser(Number(id), body);
  }

  @Delete('delete/:id')
  deleteUser(@Param('id') id: string) {
    return this.userService.deleteUser(Number(id));
  }

  @Get('email-queue')
  getEmailQueue() {
    return this.userService.getEmailQueue();
  }

  @Post('email-queue')
  sendEmail() {
    return this.userService.createEmailQueue();
  }
}
