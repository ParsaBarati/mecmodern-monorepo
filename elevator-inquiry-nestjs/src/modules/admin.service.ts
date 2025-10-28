import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcryptjs';
import { Inquiry } from '../entities/inquiry.entity';
import { User } from '../entities/user.entity';

@Injectable()
export class AdminService {
  constructor(
    @InjectRepository(Inquiry)
    private inquiryRepository: Repository<Inquiry>,
    @InjectRepository(User)
    private userRepository: Repository<User>,
  ) {}

  // Inquiry CRUD
  async createInquiry(inquiryData: Partial<Inquiry>): Promise<Inquiry> {
    const inquiry = this.inquiryRepository.create(inquiryData);
    return this.inquiryRepository.save(inquiry);
  }

  async findAllInquiries(): Promise<Inquiry[]> {
    return this.inquiryRepository.find({ 
      order: { createdAt: 'DESC' }
    });
  }

  async findInquiryById(id: number): Promise<Inquiry | null> {
    return this.inquiryRepository.findOne({ where: { id, isActive: true } });
  }

  async updateInquiry(id: number, inquiryData: Partial<Inquiry>): Promise<Inquiry | null> {
    await this.inquiryRepository.update(id, inquiryData);
    return this.findInquiryById(id);
  }

  async deleteInquiry(id: number): Promise<void> {
    await this.inquiryRepository.update(id, { isActive: false });
  }

  // User CRUD
  async findAllUsers(): Promise<User[]> {
    return this.userRepository.find({
      order: { createdAt: 'DESC' }
    });
  }

  async findUserById(id: number): Promise<User | null> {
    return this.userRepository.findOne({ where: { id } });
  }

  async createUser(userData: Partial<User>): Promise<User> {
    // Hash password if provided
    if (userData.password) {
      userData.password = await bcrypt.hash(userData.password, 10);
    }
    
    const user = this.userRepository.create(userData);
    return this.userRepository.save(user);
  }

  async updateUser(id: number, userData: Partial<User>): Promise<User | null> {
    // Hash password if provided
    if (userData.password) {
      userData.password = await bcrypt.hash(userData.password, 10);
    }
    
    await this.userRepository.update(id, userData);
    return this.findUserById(id);
  }

  async toggleUserStatus(id: number): Promise<User | null> {
    const user = await this.findUserById(id);
    if (user) {
      user.isActive = !user.isActive;
      await this.userRepository.save(user);
    }
    return user;
  }

  // Dashboard stats
  async getDashboardStats() {
    // Get all counts
    const [totalUsers, totalInquiries, pendingInquiries] = await Promise.all([
      this.userRepository.count({ where: { isActive: true } }),
      this.inquiryRepository.count(),
      this.inquiryRepository.count({ where: { status: 'pending' } }),
    ]);

    // Get recent inquiries (last 5)
    const recentInquiries = await this.inquiryRepository.find({
      order: { createdAt: 'DESC' },
      take: 5,
      relations: ['user'], // Include user data
    });

    // Get monthly inquiries (last 6 months)
    const monthlyInquiries = await this.getMonthlyInquiries();

    return {
      success: true,
      data: {
        totalInquiries,
        pendingInquiries,
        totalUsers,
        recentInquiries,
        monthlyInquiries,
      },
    };
  }

  async getMonthlyInquiries(): Promise<Array<{ name: string; inquiries: number }>> {
    const dailyData: Array<{ name: string; inquiries: number }> = [];
    
    // Log current server date
    const today = new Date();
    console.log('🗓️  Current server date:', {
      gregorian: today.toISOString().split('T')[0],
      persian: today.toLocaleDateString('fa-IR'),
    });

    // Get last 7 days data
    for (let i = 6; i >= 0; i--) {
      // Calculate date for each day going backwards
      const targetDate = new Date();
      targetDate.setDate(targetDate.getDate() - i);
      targetDate.setHours(0, 0, 0, 0);
      
      // Calculate end of day
      const endOfDay = new Date(targetDate);
      endOfDay.setHours(23, 59, 59, 999);
      
      // Count inquiries on this day
      const count = await this.inquiryRepository
        .createQueryBuilder('inquiry')
        .where('inquiry.createdAt >= :start', { start: targetDate })
        .andWhere('inquiry.createdAt <= :end', { end: endOfDay })
        .getCount();

      // Get Persian day name
      const fullDayName = targetDate.toLocaleDateString('fa-IR', { weekday: 'long' });
      const dayNumber = targetDate.toLocaleDateString('fa-IR', { day: 'numeric', month: 'numeric' });
      
      // Shorten day names for better display
      const dayNameMap: Record<string, string> = {
        'شنبه': 'شنبه',
        'یکشنبه': 'یک‌شنبه',
        'دوشنبه': 'دوشنبه',
        'سه‌شنبه': 'سه‌شنبه',
        'چهارشنبه': 'چهارشنبه',
        'پنجشنبه': 'پنج‌شنبه',
        'جمعه': 'جمعه',
      };
      
      const label = dayNameMap[fullDayName] || fullDayName;

      console.log(`📅 Day ${i} days ago:`, {
        gregorianDate: targetDate.toISOString().split('T')[0],
        persianDay: label,
        count: count,
      });

      dailyData.push({
        name: label,
        inquiries: count,
      });
    }

    console.log('📊 Final daily data:', dailyData);
    return dailyData;
  }
}
