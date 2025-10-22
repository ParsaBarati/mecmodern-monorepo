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
import { Category } from '../entities/category.entity';
import { CategoryRow } from '../entities/category-row.entity';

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
    @InjectRepository(Category)
    private categoryRepository: Repository<Category>,
    @InjectRepository(CategoryRow)
    private categoryRowRepository: Repository<CategoryRow>,
  ) {}

  async getCatalog() {
    // Get other catalog items (not motors - motors come from dynamic category only)
    const [sheaves, ropes, liners, switches, drives] = await Promise.all([
      this.sheaveRepository.find({ where: { isActive: true } }),
      this.ropeRepository.find({ where: { isActive: true } }),
      this.linerRepository.find({ where: { isActive: true } }),
      this.switchRepository.find({ where: { isActive: true } }),
      this.driveRepository.find({ where: { isActive: true } }),
    ]);

    // Get motors ONLY from dynamic category system (صفحه ادمین)
    const motorCategory = await this.categoryRepository.findOne({ 
      where: { name: 'موتور' } 
    });
    
    let motors: any[] = [];
    if (motorCategory) {
      const motorRows = await this.categoryRowRepository.find({
        where: { categoryId: motorCategory.id }
      });
      
      console.log(`📊 Loading motors from admin category: ${motorRows.length} motors found`);
      
      // Convert category rows to motor format
      motors = motorRows.map(row => {
        const data = row.data;
        
        // تبدیل مقدار system از فارسی به انگلیسی
        let systemValue = data['سیستم'] || data['نوع'] || data['system'] || '';
        if (systemValue === 'گیربکس' || systemValue.toLowerCase().includes('gear') && !systemValue.toLowerCase().includes('gearless')) {
          systemValue = 'geared';
        } else if (systemValue === 'گیرلس' || systemValue.toLowerCase().includes('gearless')) {
          systemValue = 'gearless';
        }
        
        // Extract capacity person
        const capacityPersonValue = parseInt(data['ظرفیت نفر'] || data['ظرفیت نفر '] || data['capacityPerson'] || data['capacity']) || null;
        
        return {
          id: row.id,
          brand: data['برند'] || data['brand'],
          model: data['مدل'] || data['model'],
          system: systemValue,
          country: data['کشور'] || data['country'],
          capacityPerson: capacityPersonValue,
          ratioAllowed: data['نسبت‌های مجاز'] || data['ratioAllowed'],
          speed: parseFloat(data['سرعت '] || data['سرعت'] || data['speed']) || null,
          speedMin: parseFloat(data['حداقل سرعت'] || data['speedMin'] || data['سرعت '] || data['سرعت']) || 0,
          speedMax: parseFloat(data['حداکثر سرعت'] || data['speedMax'] || data['سرعت '] || data['سرعت']) || 0,
          ratedLoadMin: parseInt(data['حداقل بار نامی'] || data['ratedLoadMin'] || data['ظرفیت وزن'] || data['ظرفیت وزن '] || data['ظرفیت وزن (کیلوگرم)']) || 0,
          ratedLoadMax: parseInt(data['حداکثر بار نامی'] || data['ratedLoadMax'] || data['ظرفیت وزن'] || data['ظرفیت وزن '] || data['ظرفیت وزن (کیلوگرم)']) || 0,
          totalRiseMin: parseInt(data['حداقل ارتفاع کل'] || data['totalRiseMin']) || 0,
          totalRiseMax: parseInt(data['حداکثر ارتفاع کل'] || data['totalRiseMax']) || 0,
          sheaveDiaMinMm: parseInt(data['حداقل قطر قرقره'] || data['sheaveDiaMinMm']) || 0,
          sheaveDiaMaxMm: parseInt(data['حداکثر قطر قرقره'] || data['sheaveDiaMaxMm']) || 0,
          ropeCountMin: parseInt(data['حداقل تعداد طناب'] || data['ropeCountMin']) || 0,
          ropeCountMax: parseInt(data['حداکثر تعداد طناب'] || data['ropeCountMax']) || 0,
          driveCompat: data['سازگاری با درایو'] || data['driveCompat'],
          powerKw: parseFloat(data['توان (کیلووات)'] || data['توان (کیلووات) '] || data['powerKw']) || 0,
          price: parseInt(data['قیمت'] || data['قیمت '] || data['قیمت (ریال)']) || 0,
          currency: data['واحد پول'] || data['واحد پول '] || data['currency'] || 'ریال',
          stock: parseInt(data['موجودی'] || data['موجودی '] || data['stock']) || 0,
          notes: data['یادداشت'] || data['notes'] || '',
          isActive: true,
        };
      });
      
      console.log(`✅ Motors loaded from admin category. Total: ${motors.length}`);
    } else {
      console.warn('⚠️ Category "موتورها" not found in database!');
    }

    return {
      motors: motors,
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
