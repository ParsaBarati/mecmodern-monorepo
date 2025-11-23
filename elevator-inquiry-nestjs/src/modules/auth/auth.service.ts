import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcryptjs';
import { User } from '../../entities/user.entity';
import axios from 'axios';

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(User)
    private userRepository: Repository<User>,
    private jwtService: JwtService,
  ) {}

  // Generate 6-digit OTP
  private generateOTP(): string {
    return Math.floor(100000 + Math.random() * 900000).toString();
  }

  // Send OTP via SMS (integrate with SMS gateway)
  private async sendSMS(mobile: string, message: string): Promise<boolean> {
    try {
      // TODO: Replace with your SMS gateway API
      // Example with Kavenegar:
      /*
      const response = await axios.post(
        `https://api.kavenegar.com/v1/${process.env.KAVENEGAR_API_KEY}/sms/send.json`,
        {
          receptor: mobile,
          message: message,
        }
      );
      return response.data.return.status === 200;
      */
      
      // For development, just log the OTP
      console.log(`📱 OTP for ${mobile}: ${message}`);
      return true;
    } catch (error) {
      console.error('Error sending SMS:', error);
      return false;
    }
  }

  // Register with password (after OTP verification)
  async register(fullName: string, mobile: string, password: string) {
    // Check if user already exists (created by OTP)
    let user = await this.userRepository.findOne({ where: { mobile } });
    
    // Hash the password
    const hashedPassword = await bcrypt.hash(password, 10);
    
    if (user) {
      // User exists from OTP, check if already has password
      if (user.password) {
        throw new Error('کاربر با این شماره موبایل قبلاً ثبت‌نام کرده است');
      }
      
      // Update existing user with hashed password
      user.fullName = fullName;
      user.password = hashedPassword;
      user.role = 'user';
      await this.userRepository.save(user);
    } else {
      // Create new user (if somehow OTP was skipped)
      user = this.userRepository.create({
        fullName,
        mobile,
        password: hashedPassword,
        role: 'user',
      });
      await this.userRepository.save(user);
    }

    // Generate JWT token
    const payload = { userId: user.id, mobile: user.mobile };
    const token = this.jwtService.sign(payload);

    return {
      success: true,
      token,
      user: {
        id: user.id,
        fullName: user.fullName,
        mobile: user.mobile,
      },
    };
  }

  // Login with password
  async login(mobile: string, password: string) {
    const user = await this.userRepository.findOne({ where: { mobile } });

    if (!user) {
      throw new Error('کاربر یافت نشد');
    }

    if (!user.password) {
      throw new Error('رمز عبور برای این کاربر تنظیم نشده است');
    }

    // Check password with bcrypt
    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      throw new Error('رمز عبور نادرست است');
    }

    // Generate JWT token
    const payload = { userId: user.id, mobile: user.mobile };
    const token = this.jwtService.sign(payload);

    return {
      success: true,
      token,
      user: {
        id: user.id,
        fullName: user.fullName,
        mobile: user.mobile,
      },
    };
  }

  async sendOTP(fullName: string, mobile: string) {
    // Check if user exists
    let user = await this.userRepository.findOne({ where: { mobile } });

    if (!user) {
      // Create new user
      user = this.userRepository.create({
        fullName,
        mobile,
      });
    } else {
      // Update user info
      user.fullName = fullName;
    }

    // Generate OTP
    const otpCode = this.generateOTP();
    const otpExpiry = new Date(Date.now() + 2 * 60 * 1000); // 2 minutes

    user.otpCode = otpCode;
    user.otpExpiry = otpExpiry;

    await this.userRepository.save(user);

    // Send SMS
    const message = `کد تایید شما: ${otpCode}`;
    await this.sendSMS(mobile, message);

    // TODO: Remove OTP from response in production - this is for testing only
    return { success: true, message: 'OTP sent successfully', otp: otpCode };
  }

  async verifyOTP(mobile: string, otp: string) {
    const user = await this.userRepository.findOne({ where: { mobile } });

    if (!user) {
      throw new Error('User not found');
    }

    if (user.otpCode !== otp) {
      throw new Error('Invalid OTP');
    }

    if (!user.otpExpiry || new Date() > user.otpExpiry) {
      throw new Error('OTP expired');
    }

    // Clear OTP
    user.otpCode = null;
    user.otpExpiry = null;
    await this.userRepository.save(user);

    // Generate JWT token
    const payload = { userId: user.id, mobile: user.mobile };
    const token = this.jwtService.sign(payload);

    return {
      success: true,
      token,
      user: {
        id: user.id,
        fullName: user.fullName,
        mobile: user.mobile,
      },
    };
  }

  async verifyToken(token: string) {
    try {
      const payload = this.jwtService.verify(token);
      const user = await this.userRepository.findOne({ where: { id: payload.userId } });
      return user;
    } catch (error) {
      return null;
    }
  }
}

