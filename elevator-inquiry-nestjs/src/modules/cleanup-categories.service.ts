import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Category } from '../entities/category.entity';

@Injectable()
export class CleanupCategoriesService {
  constructor(
    @InjectRepository(Category)
    private categoryRepository: Repository<Category>,
  ) {}

  async cleanupDuplicates() {
    // List of English category names to remove
    const englishNames = ['Motors', 'Sheaves', 'Ropes', 'Liners', 'Switches', 'Drives'];
    
    for (const name of englishNames) {
      const category = await this.categoryRepository.findOne({
        where: { name },
      });

      if (category) {
        await this.categoryRepository.delete(category.id);
        console.log(`🗑️  Deleted duplicate category: ${name}`);
      }
    }

    console.log('✅ Cleanup complete - only Farsi categories remain');
  }
}


