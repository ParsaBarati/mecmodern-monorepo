import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Inquiry } from '../entities/inquiry.entity';
import { User } from '../entities/user.entity';
import { Category } from '../entities/category.entity';
import { CategoryRow } from '../entities/category-row.entity';
import { AdminService } from './admin.service';
import { AdminController } from './admin.controller';
import { DynamicCategoryService } from './dynamic-category/dynamic-category.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([Inquiry, User, Category, CategoryRow]),
  ],
  providers: [AdminService, DynamicCategoryService],
  controllers: [AdminController],
})
export class AdminModule {}
