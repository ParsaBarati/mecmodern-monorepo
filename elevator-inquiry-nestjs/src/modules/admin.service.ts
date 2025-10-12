import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Motor } from '../entities/motor.entity';
import { Sheave } from '../entities/sheave.entity';
import { Rope } from '../entities/rope.entity';
import { Liner } from '../entities/liner.entity';
import { Switch } from '../entities/switch.entity';
import { Drive } from '../entities/drive.entity';
import { Inquiry } from '../entities/inquiry.entity';
import { User } from '../entities/user.entity';

@Injectable()
export class AdminService {
  constructor(
    @InjectRepository(Motor)
    private motorRepository: Repository<Motor>,
    @InjectRepository(Sheave)
    private sheaveRepository: Repository<Sheave>,
    @InjectRepository(Rope)
    private ropeRepository: Repository<Rope>,
    @InjectRepository(Liner)
    private linerRepository: Repository<Liner>,
    @InjectRepository(Switch)
    private switchRepository: Repository<Switch>,
    @InjectRepository(Drive)
    private driveRepository: Repository<Drive>,
    @InjectRepository(Inquiry)
    private inquiryRepository: Repository<Inquiry>,
    @InjectRepository(User)
    private userRepository: Repository<User>,
  ) {}

  // Motor CRUD
  async createMotor(motorData: Partial<Motor>): Promise<Motor> {
    const motor = this.motorRepository.create(motorData);
    return this.motorRepository.save(motor);
  }

  async findAllMotors(): Promise<Motor[]> {
    return this.motorRepository.find({ where: { isActive: true } });
  }

  async findMotorById(id: number): Promise<Motor | null> {
    return this.motorRepository.findOne({ where: { id, isActive: true } });
  }

  async updateMotor(id: number, motorData: Partial<Motor>): Promise<Motor | null> {
    await this.motorRepository.update(id, motorData);
    return this.findMotorById(id);
  }

  async deleteMotor(id: number): Promise<void> {
    await this.motorRepository.update(id, { isActive: false });
  }

  // Sheave CRUD
  async createSheave(sheaveData: Partial<Sheave>): Promise<Sheave> {
    const sheave = this.sheaveRepository.create(sheaveData);
    return this.sheaveRepository.save(sheave);
  }

  async findAllSheaves(): Promise<Sheave[]> {
    return this.sheaveRepository.find({ where: { isActive: true } });
  }

  async findSheaveById(id: number): Promise<Sheave | null> {
    return this.sheaveRepository.findOne({ where: { id, isActive: true } });
  }

  async updateSheave(id: number, sheaveData: Partial<Sheave>): Promise<Sheave | null> {
    await this.sheaveRepository.update(id, sheaveData);
    return this.findSheaveById(id);
  }

  async deleteSheave(id: number): Promise<void> {
    await this.sheaveRepository.update(id, { isActive: false });
  }

  // Rope CRUD
  async createRope(ropeData: Partial<Rope>): Promise<Rope> {
    const rope = this.ropeRepository.create(ropeData);
    return this.ropeRepository.save(rope);
  }

  async findAllRopes(): Promise<Rope[]> {
    return this.ropeRepository.find({ where: { isActive: true } });
  }

  async findRopeById(id: number): Promise<Rope | null> {
    return this.ropeRepository.findOne({ where: { id, isActive: true } });
  }

  async updateRope(id: number, ropeData: Partial<Rope>): Promise<Rope | null> {
    await this.ropeRepository.update(id, ropeData);
    return this.findRopeById(id);
  }

  async deleteRope(id: number): Promise<void> {
    await this.ropeRepository.update(id, { isActive: false });
  }

  // Inquiry CRUD
  async createInquiry(inquiryData: Partial<Inquiry>): Promise<Inquiry> {
    const inquiry = this.inquiryRepository.create(inquiryData);
    return this.inquiryRepository.save(inquiry);
  }

  async findAllInquiries(): Promise<Inquiry[]> {
    return this.inquiryRepository.find({ 
      where: { isActive: true },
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

  // Liner CRUD
  async createLiner(linerData: Partial<Liner>): Promise<Liner> {
    const liner = this.linerRepository.create(linerData);
    return this.linerRepository.save(liner);
  }

  async findAllLiners(): Promise<Liner[]> {
    return this.linerRepository.find({ where: { isActive: true } });
  }

  async findLinerById(id: number): Promise<Liner | null> {
    return this.linerRepository.findOne({ where: { id, isActive: true } });
  }

  async updateLiner(id: number, linerData: Partial<Liner>): Promise<Liner | null> {
    await this.linerRepository.update(id, linerData);
    return this.findLinerById(id);
  }

  async deleteLiner(id: number): Promise<void> {
    await this.linerRepository.update(id, { isActive: false });
  }

  // Switch CRUD
  async createSwitch(switchData: Partial<Switch>): Promise<Switch> {
    const switchEntity = this.switchRepository.create(switchData);
    return this.switchRepository.save(switchEntity);
  }

  async findAllSwitches(): Promise<Switch[]> {
    return this.switchRepository.find({ where: { isActive: true } });
  }

  async findSwitchById(id: number): Promise<Switch | null> {
    return this.switchRepository.findOne({ where: { id, isActive: true } });
  }

  async updateSwitch(id: number, switchData: Partial<Switch>): Promise<Switch | null> {
    await this.switchRepository.update(id, switchData);
    return this.findSwitchById(id);
  }

  async deleteSwitch(id: number): Promise<void> {
    await this.switchRepository.update(id, { isActive: false });
  }

  // Drive CRUD
  async createDrive(driveData: Partial<Drive>): Promise<Drive> {
    const drive = this.driveRepository.create(driveData);
    return this.driveRepository.save(drive);
  }

  async findAllDrives(): Promise<Drive[]> {
    return this.driveRepository.find({ where: { isActive: true } });
  }

  async findDriveById(id: number): Promise<Drive | null> {
    return this.driveRepository.findOne({ where: { id, isActive: true } });
  }

  async updateDrive(id: number, driveData: Partial<Drive>): Promise<Drive | null> {
    await this.driveRepository.update(id, driveData);
    return this.findDriveById(id);
  }

  async deleteDrive(id: number): Promise<void> {
    await this.driveRepository.update(id, { isActive: false });
  }

  // Dashboard stats
  async getDashboardStats() {
    // Get all counts
    const [totalMotors, totalUsers, totalInquiries, pendingInquiries] = await Promise.all([
      this.motorRepository.count({ where: { isActive: true } }),
      this.userRepository.count({ where: { isActive: true } }),
      this.inquiryRepository.count(),
      this.inquiryRepository.count({ where: { status: 'pending' } }),
    ]);

    // Get recent inquiries (last 5)
    const recentInquiries = await this.inquiryRepository.find({
      order: { createdAt: 'DESC' },
      take: 5,
    });

    return {
      success: true,
      data: {
        totalInquiries,
        pendingInquiries,
        totalUsers,
        totalMotors,
        recentInquiries,
      },
    };
  }
}
