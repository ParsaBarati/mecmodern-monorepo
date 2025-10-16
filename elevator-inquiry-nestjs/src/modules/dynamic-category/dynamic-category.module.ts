import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Category } from '../../entities/category.entity';
import { CategoryRow } from '../../entities/category-row.entity';
import { Motor } from '../../entities/motor.entity';
import { Sheave } from '../../entities/sheave.entity';
import { Rope } from '../../entities/rope.entity';
import { Liner } from '../../entities/liner.entity';
import { Switch } from '../../entities/switch.entity';
import { Drive } from '../../entities/drive.entity';
import { DynamicCategoryController } from './dynamic-category.controller';
import { DynamicCategoryService } from './dynamic-category.service';
import { CleanupCategoriesService } from '../cleanup-categories.service';
import { DataSyncService } from '../data-sync.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([Category, CategoryRow, Motor, Sheave, Rope, Liner, Switch, Drive]),
  ],
  controllers: [DynamicCategoryController],
  providers: [DynamicCategoryService, CleanupCategoriesService, DataSyncService],
  exports: [DynamicCategoryService],
})
export class DynamicCategoryModule {}
