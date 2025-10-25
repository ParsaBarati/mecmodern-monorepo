import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Inquiry } from '../entities/inquiry.entity';
import { Category } from '../entities/category.entity';
import { CategoryRow } from '../entities/category-row.entity';
import { PublicService } from './public.service';
import { PublicController } from './public.controller';
import { PublicCategoryController } from './public-category.controller';
import { DynamicCategoryModule } from './dynamic-category/dynamic-category.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Inquiry, Category, CategoryRow]),
    DynamicCategoryModule,
  ],
  providers: [PublicService],
  controllers: [PublicController, PublicCategoryController],
})
export class PublicModule {}
