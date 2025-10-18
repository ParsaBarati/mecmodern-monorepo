import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Motor } from '../entities/motor.entity';
import { Sheave } from '../entities/sheave.entity';
import { Rope } from '../entities/rope.entity';
import { Liner } from '../entities/liner.entity';
import { Switch } from '../entities/switch.entity';
import { Drive } from '../entities/drive.entity';
import { Inquiry } from '../entities/inquiry.entity';
import { Category } from '../entities/category.entity';
import { CategoryRow } from '../entities/category-row.entity';
import { PublicService } from './public.service';
import { PublicController } from './public.controller';
import { PublicCategoryController } from './public-category.controller';
import { DynamicCategoryModule } from './dynamic-category/dynamic-category.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Motor, Sheave, Rope, Liner, Switch, Drive, Inquiry, Category, CategoryRow]),
    DynamicCategoryModule,
  ],
  providers: [PublicService],
  controllers: [PublicController, PublicCategoryController],
})
export class PublicModule {}
