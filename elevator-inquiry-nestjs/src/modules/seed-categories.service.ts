import { Injectable, OnModuleInit } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Category } from '../entities/category.entity';

@Injectable()
export class SeedCategoriesService implements OnModuleInit {
  constructor(
    @InjectRepository(Category)
    private categoryRepository: Repository<Category>,
  ) {}

  async onModuleInit() {
    // Disabled: No auto-seeding on startup
    // Categories should be managed through admin panel
    // await this.seedCategories();
  }

  async seedCategories() {
    const categoriesData = [
      {
        name: 'موتورها',
        description: 'مدیریت موتورهای آسانسور',
        columns: [
          { name: 'برند', type: 'string' },
          { name: 'مدل', type: 'string' },
          { name: 'سیستم', type: 'string' },
          { name: 'کشور', type: 'string' },
          { name: 'نسبت‌های مجاز', type: 'string' },
          { name: 'حداقل سرعت', type: 'number' },
          { name: 'حداکثر سرعت', type: 'number' },
          { name: 'حداقل بار نامی', type: 'number' },
          { name: 'حداکثر بار نامی', type: 'number' },
          { name: 'حداقل ارتفاع کل', type: 'number' },
          { name: 'حداکثر ارتفاع کل', type: 'number' },
          { name: 'حداقل قطر قرقره', type: 'number' },
          { name: 'حداکثر قطر قرقره', type: 'number' },
          { name: 'حداقل تعداد طناب', type: 'number' },
          { name: 'حداکثر تعداد طناب', type: 'number' },
          { name: 'سازگاری با درایو', type: 'string' },
          { name: 'توان (کیلووات)', type: 'number' },
          { name: 'قیمت', type: 'number' },
          { name: 'واحد پول', type: 'string' },
          { name: 'موجودی', type: 'number' },
          { name: 'یادداشت', type: 'string' },
        ],
        isActive: true,
      },
      {
        name: 'قرقره‌ها',
        description: 'مدیریت قرقره‌های آسانسور',
        columns: [
          { name: 'برند', type: 'string' },
          { name: 'مدل', type: 'string' },
          { name: 'قطر', type: 'number' },
          { name: 'تعداد شیار', type: 'number' },
          { name: 'قیمت', type: 'number' },
          { name: 'واحد پول', type: 'string' },
          { name: 'موجودی', type: 'number' },
          { name: 'یادداشت', type: 'string' },
        ],
        isActive: true,
      },
      {
        name: 'طناب‌ها',
        description: 'مدیریت طناب‌های آسانسور',
        columns: [
          { name: 'برند', type: 'string' },
          { name: 'مدل', type: 'string' },
          { name: 'قطر', type: 'number' },
          { name: 'نوع', type: 'string' },
          { name: 'قیمت هر متر', type: 'number' },
          { name: 'واحد پول', type: 'string' },
          { name: 'موجودی', type: 'number' },
          { name: 'یادداشت', type: 'string' },
        ],
        isActive: true,
      },
      {
        name: 'لاینرها',
        description: 'مدیریت لاینرهای آسانسور',
        columns: [
          { name: 'برند', type: 'string' },
          { name: 'مدل', type: 'string' },
          { name: 'نوع', type: 'string' },
          { name: 'جنس', type: 'string' },
          { name: 'قیمت', type: 'number' },
          { name: 'واحد پول', type: 'string' },
          { name: 'موجودی', type: 'number' },
          { name: 'یادداشت', type: 'string' },
        ],
        isActive: true,
      },
      {
        name: 'سوئیچ‌ها',
        description: 'مدیریت سوئیچ‌های آسانسور',
        columns: [
          { name: 'برند', type: 'string' },
          { name: 'مدل', type: 'string' },
          { name: 'نوع', type: 'string' },
          { name: 'ولتاژ', type: 'number' },
          { name: 'جریان', type: 'number' },
          { name: 'قیمت', type: 'number' },
          { name: 'واحد پول', type: 'string' },
          { name: 'موجودی', type: 'number' },
          { name: 'یادداشت', type: 'string' },
        ],
        isActive: true,
      },
      {
        name: 'درایوها',
        description: 'مدیریت درایوهای آسانسور',
        columns: [
          { name: 'برند', type: 'string' },
          { name: 'مدل', type: 'string' },
          { name: 'نوع', type: 'string' },
          { name: 'توان', type: 'number' },
          { name: 'ولتاژ', type: 'number' },
          { name: 'جریان', type: 'number' },
          { name: 'قیمت', type: 'number' },
          { name: 'واحد پول', type: 'string' },
          { name: 'موجودی', type: 'number' },
          { name: 'یادداشت', type: 'string' },
        ],
        isActive: true,
      },
    ];

    for (const categoryData of categoriesData) {
      const existing = await this.categoryRepository.findOne({
        where: { name: categoryData.name },
      });

      if (!existing) {
        const category = this.categoryRepository.create(categoryData);
        await this.categoryRepository.save(category);
        console.log(`✅ Seeded category: ${categoryData.name}`);
      } else {
        console.log(`⏭️  Category already exists: ${categoryData.name}`);
      }
    }
  }
}

