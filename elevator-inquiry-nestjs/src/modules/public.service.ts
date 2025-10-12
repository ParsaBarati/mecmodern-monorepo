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

@Injectable()
export class PublicService {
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
  ) {}

  async getCatalog() {
    const [motors, sheaves, ropes, liners, switches, drives] = await Promise.all([
      this.motorRepository.find({ where: { isActive: true } }),
      this.sheaveRepository.find({ where: { isActive: true } }),
      this.ropeRepository.find({ where: { isActive: true } }),
      this.linerRepository.find({ where: { isActive: true } }),
      this.switchRepository.find({ where: { isActive: true } }),
      this.driveRepository.find({ where: { isActive: true } }),
    ]);

    return {
      motors,
      sheaves,
      ropes,
      liners,
      switches,
      drives,
    };
  }

  async submitInquiry(inquiryData: any) {
    const inquiry = this.inquiryRepository.create({
      formData: JSON.stringify(inquiryData),
      buildingName: inquiryData.buildingName || inquiryData.building_name || 'بدون نام',
      contactName: inquiryData.contactName || inquiryData.contact_name || null,
      contactPhone: inquiryData.contactPhone || inquiryData.contact_phone || null,
      contactEmail: inquiryData.contactEmail || inquiryData.contact_email || null,
      status: 'pending',
      isActive: true,
    });

    return this.inquiryRepository.save(inquiry);
  }
}
