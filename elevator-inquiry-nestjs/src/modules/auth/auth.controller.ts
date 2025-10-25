import { Controller, Post, Body, HttpException, HttpStatus } from '@nestjs/common';
import { AuthService } from './auth.service';

@Controller('api/auth')
export class AuthController {
  constructor(private authService: AuthService) {}

  @Post('register')
  async register(@Body() body: { fullName: string; mobile: string; password: string }) {
    try {
      return await this.authService.register(body.fullName, body.mobile, body.password);
    } catch (error) {
      throw new HttpException(
        { success: false, message: error.message },
        HttpStatus.BAD_REQUEST,
      );
    }
  }

  @Post('login')
  async login(@Body() body: { mobile: string; password: string }) {
    try {
      return await this.authService.login(body.mobile, body.password);
    } catch (error) {
      throw new HttpException(
        { success: false, message: error.message },
        HttpStatus.BAD_REQUEST,
      );
    }
  }

  @Post('send-otp')
  async sendOTP(@Body() body: { fullName: string; mobile: string }) {
    try {
      return await this.authService.sendOTP(body.fullName, body.mobile);
    } catch (error) {
      throw new HttpException(
        { success: false, message: error.message },
        HttpStatus.BAD_REQUEST,
      );
    }
  }

  @Post('verify-otp')
  async verifyOTP(@Body() body: { mobile: string; otp: string }) {
    try {
      return await this.authService.verifyOTP(body.mobile, body.otp);
    } catch (error) {
      throw new HttpException(
        { success: false, message: error.message },
        HttpStatus.BAD_REQUEST,
      );
    }
  }
}

