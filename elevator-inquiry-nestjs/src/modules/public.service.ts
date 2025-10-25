import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Inquiry } from '../entities/inquiry.entity';
import { Category } from '../entities/category.entity';
import { CategoryRow } from '../entities/category-row.entity';

@Injectable()
export class PublicService {
  constructor(
    @InjectRepository(Inquiry)
    private inquiryRepository: Repository<Inquiry>,
    @InjectRepository(Category)
    private categoryRepository: Repository<Category>,
    @InjectRepository(CategoryRow)
    private categoryRowRepository: Repository<CategoryRow>,
  ) {}

  async getCatalog() {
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
      sheaves: [], // Not used
      ropes: [], // Not used
      liners: [], // Not used
      switches: [], // Not used
      drives: [], // Not used
    };
  }

  async submitInquiry(inquiryData: any) {
    // Generate inquiry number
    const date = new Date();
    const dateStr = date.toISOString().split('T')[0].replace(/-/g, '');
    const count = await this.inquiryRepository
      .createQueryBuilder('inquiry')
      .where('inquiry.inquiryNumber LIKE :prefix', { prefix: `INQ-${dateStr}-%` })
      .getCount();
    const sequence = (count + 1).toString().padStart(3, '0');
    const inquiryNumber = `INQ-${dateStr}-${sequence}`;

    const inquiry = this.inquiryRepository.create({
      inquiryNumber,
      userId: inquiryData.userId || null,
      formData: inquiryData,
      invoiceTypes: inquiryData.invoiceTypes?.join(',') || '',
      totalPrice: inquiryData.totalCost || 0,
      status: 'pending',
      isActive: true,
    });

    return this.inquiryRepository.save(inquiry);
  }
}
