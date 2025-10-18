import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Category } from '../entities/category.entity';
import { CategoryRow } from '../entities/category-row.entity';
import { Motor } from '../entities/motor.entity';
import { Sheave } from '../entities/sheave.entity';
import { Rope } from '../entities/rope.entity';
import { Liner } from '../entities/liner.entity';
import { Switch } from '../entities/switch.entity';
import { Drive } from '../entities/drive.entity';

@Injectable()
export class DataSyncService {
  constructor(
    @InjectRepository(Category)
    private categoryRepository: Repository<Category>,
    @InjectRepository(CategoryRow)
    private rowRepository: Repository<CategoryRow>,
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
  ) {}

  async syncAllData() {
    console.log('🔄 Starting data synchronization...');
    
    await this.syncMotors();
    await this.syncSheaves();
    await this.syncRopes();
    await this.syncLiners();
    await this.syncSwitches();
    await this.syncDrives();
    
    console.log('✅ Data synchronization completed!');
  }

  private async syncMotors() {
    const category = await this.categoryRepository.findOne({ where: { name: 'موتورها' } });
    if (!category) {
      console.log('⚠️  Category موتورها not found');
      return;
    }

    const motors = await this.motorRepository.find();
    console.log(`📊 Syncing ${motors.length} motors...`);

    for (const motor of motors) {
      const data = {
        'برند': motor.brand,
        'مدل': motor.model,
        'سیستم': motor.system,
        'کشور': motor.country,
        'نسبت‌های مجاز': motor.ratioAllowed,
        'حداقل سرعت': motor.speedMin,
        'حداکثر سرعت': motor.speedMax,
        'حداقل بار نامی': motor.ratedLoadMin,
        'حداکثر بار نامی': motor.ratedLoadMax,
        'حداقل ارتفاع کل': motor.totalRiseMin,
        'حداکثر ارتفاع کل': motor.totalRiseMax,
        'حداقل قطر قرقره': motor.sheaveDiaMinMm,
        'حداکثر قطر قرقره': motor.sheaveDiaMaxMm,
        'حداقل تعداد طناب': motor.ropeCountMin,
        'حداکثر تعداد طناب': motor.ropeCountMax,
        'سازگاری با درایو': motor.driveCompat,
        'توان (کیلووات)': motor.powerKw,
        'قیمت': motor.price,
        'واحد پول': motor.currency,
        'موجودی': motor.stock,
        'یادداشت': motor.notes,
      };

      await this.rowRepository.save({
        categoryId: category.id,
        data,
      });
    }

    console.log(`✅ Synced ${motors.length} motors`);
  }

  private async syncSheaves() {
    const category = await this.categoryRepository.findOne({ where: { name: 'قرقره‌ها' } });
    if (!category) return;

    const items = await this.sheaveRepository.find();
    console.log(`📊 Syncing ${items.length} sheaves...`);

    for (const item of items) {
      await this.rowRepository.save({
        categoryId: category.id,
        data: {
          'برند': (item as any).brand || '',
          'مدل': (item as any).model || '',
          'قطر': (item as any).diameter || 0,
          'تعداد شیار': (item as any).grooveCount || 0,
          'قیمت': (item as any).price || 0,
          'واحد پول': (item as any).currency || 'IRT',
          'موجودی': (item as any).stock || 0,
          'یادداشت': (item as any).notes || '',
        },
      });
    }

    console.log(`✅ Synced ${items.length} sheaves`);
  }

  private async syncRopes() {
    const category = await this.categoryRepository.findOne({ where: { name: 'طناب‌ها' } });
    if (!category) return;

    const items = await this.ropeRepository.find();
    console.log(`📊 Syncing ${items.length} ropes...`);

    for (const item of items) {
      await this.rowRepository.save({
        categoryId: category.id,
        data: {
          'برند': (item as any).brand || '',
          'مدل': (item as any).model || '',
          'قطر': (item as any).diameter || 0,
          'نوع': (item as any).type || '',
          'قیمت هر متر': (item as any).pricePerMeter || 0,
          'واحد پول': (item as any).currency || 'IRT',
          'موجودی': (item as any).stock || 0,
          'یادداشت': (item as any).notes || '',
        },
      });
    }

    console.log(`✅ Synced ${items.length} ropes`);
  }

  private async syncLiners() {
    const category = await this.categoryRepository.findOne({ where: { name: 'لاینرها' } });
    if (!category) return;

    const items = await this.linerRepository.find();
    console.log(`📊 Syncing ${items.length} liners...`);

    for (const item of items) {
      await this.rowRepository.save({
        categoryId: category.id,
        data: {
          'برند': (item as any).brand || '',
          'مدل': (item as any).model || '',
          'نوع': (item as any).type || '',
          'جنس': (item as any).material || '',
          'قیمت': (item as any).price || 0,
          'واحد پول': (item as any).currency || 'IRT',
          'موجودی': (item as any).stock || 0,
          'یادداشت': (item as any).notes || '',
        },
      });
    }

    console.log(`✅ Synced ${items.length} liners`);
  }

  private async syncSwitches() {
    const category = await this.categoryRepository.findOne({ where: { name: 'سوئیچ‌ها' } });
    if (!category) return;

    const items = await this.switchRepository.find();
    console.log(`📊 Syncing ${items.length} switches...`);

    for (const item of items) {
      await this.rowRepository.save({
        categoryId: category.id,
        data: {
          'برند': (item as any).brand || '',
          'مدل': (item as any).model || '',
          'نوع': (item as any).type || '',
          'ولتاژ': (item as any).voltage || 0,
          'جریان': (item as any).current || 0,
          'قیمت': (item as any).price || 0,
          'واحد پول': (item as any).currency || 'IRT',
          'موجودی': (item as any).stock || 0,
          'یادداشت': (item as any).notes || '',
        },
      });
    }

    console.log(`✅ Synced ${items.length} switches`);
  }

  private async syncDrives() {
    const category = await this.categoryRepository.findOne({ where: { name: 'درایوها' } });
    if (!category) return;

    const items = await this.driveRepository.find();
    console.log(`📊 Syncing ${items.length} drives...`);

    for (const item of items) {
      await this.rowRepository.save({
        categoryId: category.id,
        data: {
          'برند': (item as any).brand || '',
          'مدل': (item as any).model || '',
          'نوع': (item as any).type || '',
          'توان': (item as any).power || 0,
          'ولتاژ': (item as any).voltage || 0,
          'جریان': (item as any).current || 0,
          'قیمت': (item as any).price || 0,
          'واحد پول': (item as any).currency || 'IRT',
          'موجودی': (item as any).stock || 0,
          'یادداشت': (item as any).notes || '',
        },
      });
    }

    console.log(`✅ Synced ${items.length} drives`);
  }
}

