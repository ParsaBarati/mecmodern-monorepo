import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Inquiry } from '../../entities/inquiry.entity';

@Injectable()
export class InquiryService {
  constructor(
    @InjectRepository(Inquiry)
    private inquiryRepository: Repository<Inquiry>,
  ) {}

  // Generate inquiry number (e.g., INQ-20240101-001)
  private async generateInquiryNumber(): Promise<string> {
    const date = new Date();
    const dateStr = date.toISOString().split('T')[0].replace(/-/g, '');
    
    const count = await this.inquiryRepository
      .createQueryBuilder('inquiry')
      .where('inquiry.inquiryNumber LIKE :prefix', { prefix: `INQ-${dateStr}-%` })
      .getCount();
    
    const sequence = (count + 1).toString().padStart(3, '0');
    return `INQ-${dateStr}-${sequence}`;
  }

  async create(userId: number, formData: any) {
    const inquiryNumber = await this.generateInquiryNumber();

    const inquiry = this.inquiryRepository.create({
      inquiryNumber,
      userId,
      formData,
      invoiceTypes: formData.invoiceTypes?.join(',') || '',
      totalPrice: this.calculateTotalPrice(formData),
      status: 'pending',
    });

    return await this.inquiryRepository.save(inquiry);
  }

  async findByUser(userId: number) {
    return await this.inquiryRepository.find({
      where: { userId },
      order: { createdAt: 'DESC' },
    });
  }

  async findAll() {
    return await this.inquiryRepository.find({
      relations: ['user'],
      order: { createdAt: 'DESC' },
    });
  }

  async findOne(id: number) {
    return await this.inquiryRepository.findOne({
      where: { id },
      relations: ['user'],
    });
  }

  async updateStatus(id: number, status: string, adminNote?: string) {
    const inquiry = await this.inquiryRepository.findOne({ where: { id } });
    if (!inquiry) {
      throw new Error('Inquiry not found');
    }

    inquiry.status = status;
    if (adminNote !== undefined) {
      inquiry.adminNote = adminNote;
    }

    return await this.inquiryRepository.save(inquiry);
  }

  private calculateTotalPrice(formData: any): number {
    let total = 0;

    // Add motor price
    if (formData.motorPrice) {
      total += parseFloat(formData.motorPrice) || 0;
    }

    // Add rail price
    if (formData.railPrice) {
      total += parseFloat(formData.railPrice) || 0;
    }

    // Add door price
    if (formData.doorAutoPrice && formData.doorAutoLeaves) {
      total += (parseFloat(formData.doorAutoPrice) || 0) * (parseInt(formData.doorAutoLeaves) || 1);
    } else if (formData.doorSemiPrice) {
      total += parseFloat(formData.doorSemiPrice) || 0;
    }

    // Add accessories
    if (formData.accessories && formData.accessoryType === 'with') {
      total += formData.accessories.reduce((sum: number, acc: any) => sum + (acc.totalPrice || 0), 0);
    }

    // Add calculated parts
    if (formData.calculatedParts && formData.calculatedParts.totals && formData.calculatedParts.totals.totalPrice) {
      total += parseFloat(formData.calculatedParts.totals.totalPrice) || 0;
    }

    return total;
  }
}

