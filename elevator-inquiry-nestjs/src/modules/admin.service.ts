import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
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
    const user = this.userRepository.create(userData);
    return this.userRepository.save(user);
  }

  async updateUser(id: number, userData: Partial<User>): Promise<User | null> {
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

    return {
      success: true,
      data: {
        totalInquiries,
        pendingInquiries,
        totalUsers,
        recentInquiries,
      },
    };
  }
}
