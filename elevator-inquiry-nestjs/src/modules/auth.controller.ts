import { Controller, Post, Body, UseGuards, Get, Request, UnauthorizedException } from '@nestjs/common';
import { AuthService } from './auth.service';
import { JwtAuthGuard } from './jwt-auth.guard';

@Controller('auth')
export class AuthController {
  constructor(private authService: AuthService) {}

  @Post('login')
  async login(@Body() loginDto: { username?: string; email?: string; password: string }) {
    // Accept either username or email
    const identifier = loginDto.username || loginDto.email;
    
    if (!identifier) {
      throw new UnauthorizedException('Username or email is required');
    }
    
    if (!loginDto.password) {
      throw new UnauthorizedException('Password is required');
    }
    
    const user = await this.authService.validateUser(identifier, loginDto.password);
    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }
    return this.authService.login(user);
  }

  @UseGuards(JwtAuthGuard)
  @Get('profile')
  getProfile(@Request() req) {
    return req.user;
  }
}
