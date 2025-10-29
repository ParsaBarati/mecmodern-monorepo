import { Injectable, UnauthorizedException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcryptjs';
import { User } from '../entities/user.entity';

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(User)
    private userRepository: Repository<User>,
    private jwtService: JwtService,
  ) {}

  async validateUser(usernameOrEmail: string, password: string): Promise<any> {
    console.log('🔍 [AUTH SERVICE] Validating user with identifier:', usernameOrEmail);
    
    // Try to find user by username or email
    console.log('🔍 [AUTH SERVICE] Searching by username...');
    let user = await this.userRepository.findOne({ where: { username: usernameOrEmail } });
    
    // If not found by username, try email
    if (!user) {
      console.log('🔍 [AUTH SERVICE] Not found by username, searching by email...');
      user = await this.userRepository.findOne({ where: { email: usernameOrEmail } });
    }
    
    if (!user) {
      console.log('❌ [AUTH SERVICE] User not found in database');
      return null;
    }
    
    console.log('✅ [AUTH SERVICE] User found:', user.username, '- Checking password...');
    const passwordMatch = await bcrypt.compare(password, user.password);
    
    if (passwordMatch) {
      console.log('✅ [AUTH SERVICE] Password match successful');
      const { password, ...result } = user;
      return result;
    } else {
      console.log('❌ [AUTH SERVICE] Password mismatch');
      return null;
    }
  }

  async login(user: any) {
    console.log('🔑 [AUTH SERVICE] Creating JWT token for user:', user.username);
    const payload = { username: user.username, sub: user.id, role: user.role };
    const token = this.jwtService.sign(payload);
    console.log('✅ [AUTH SERVICE] JWT token created successfully');
    
    return {
      access_token: token,
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        role: user.role,
      },
    };
  }

  async createDefaultAdmin() {
    const existingAdmin = await this.userRepository.findOne({ where: { username: 'admin' } });
    
    if (!existingAdmin) {
      const hashedPassword = await bcrypt.hash('admin123', 10);
      
      const admin = this.userRepository.create({
        username: 'admin',
        password: hashedPassword,
        email: 'admin@elevator.com',
        role: 'admin',
        isActive: true,
      });
      
      await this.userRepository.save(admin);
      console.log('✅ Default admin user created:');
      console.log('   Username: admin');
      console.log('   Password: admin123');
    }
  }
}
