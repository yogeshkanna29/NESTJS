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
import { JwtAuthGuard } from 'src/auth/jwt-auth.guard';
import { Request } from '@nestjs/common';

@Controller('users')
export class UserController {
  constructor(private readonly userService: UserService) {}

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
    return this.userService.updateUser(BigInt(id), body);
  }

  @Delete('delete/:id')
  deleteUser(@Param('id') id: string) {
    return this.userService.deleteUser(BigInt(id));
  }

  @Get('email-queue')
  getEmailQueue() {
    return this.userService.getEmailQueue();
  }

  @Post('email-queue')
  sendEmail() {
    return this.userService.createEmailQueue();
  }

  @Get('getEntireDatabase')
  getAllUsers() {
    return this.userService.getEntireDatabase();
  }

  @Get('getAllTableNames')
  getAllTableNames() {
    return this.userService.getAllTables();
  }

  @Get('getTableData/:tableName')
  getTableData(@Param('tableName') tableName: string) {
    return this.userService.getTableData(tableName);
  }
}
