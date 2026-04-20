import { Body, Controller, Post } from '@nestjs/common';
import { AuthService } from './auth.service';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('login')
  async loginUser(@Body() body: { email: string; password: string }) {
    const user = await this.authService.login(body.email, body.password);

    return {
      success: true,
      message: 'Login successful',
      data: user,
    };
  }

  @Post('register')
  async registerUser(
    @Body() body: { name: string; email: string; password: string },
  ) {
    const user = await this.authService.register(
      body.name,
      body.email,
      body.password,
    );

    return {
      success: true,
      message: 'User registered successfully',
      data: user,
    };
  }
}
