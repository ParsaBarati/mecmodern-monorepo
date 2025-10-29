import { Controller, Post, Body, UseGuards, Get, Request, UnauthorizedException } from '@nestjs/common';
import { AuthService } from './auth.service';
import { JwtAuthGuard } from './jwt-auth.guard';

@Controller('auth')
export class AuthController {
  constructor(private authService: AuthService) {}

  @Post('login')
  async login(@Body() loginDto: { username?: string; email?: string; password: string }) {
    console.log('🔐 [AUTH CONTROLLER] Login request received');
    console.log('📦 [AUTH CONTROLLER] Request body:', JSON.stringify({ 
      username: loginDto.username, 
      email: loginDto.email,
      hasPassword: !!loginDto.password 
    }));
    
    // Accept either username or email
    const identifier = loginDto.username || loginDto.email;
    
    if (!identifier) {
      console.log('❌ [AUTH CONTROLLER] No identifier provided');
      throw new UnauthorizedException('Username or email is required');
    }
    
    if (!loginDto.password) {
      console.log('❌ [AUTH CONTROLLER] No password provided');
      throw new UnauthorizedException('Password is required');
    }
    
    console.log('🔍 [AUTH CONTROLLER] Validating user with identifier:', identifier);
    const user = await this.authService.validateUser(identifier, loginDto.password);
    
    if (!user) {
      console.log('❌ [AUTH CONTROLLER] User validation failed');
      throw new UnauthorizedException('Invalid credentials');
    }
    
    console.log('✅ [AUTH CONTROLLER] User validated successfully:', user.username);
    const result = await this.authService.login(user);
    console.log('✅ [AUTH CONTROLLER] Login successful, returning token');
    return result;
  }

  @UseGuards(JwtAuthGuard)
  @Get('profile')
  getProfile(@Request() req) {
    return req.user;
  }
}
