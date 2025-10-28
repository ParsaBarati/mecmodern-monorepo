import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AuthModule } from './modules/auth.module';
import { AdminModule } from './modules/admin.module';
import { PublicModule } from './modules/public.module';
import { SeedService } from './modules/seed.service';
import { SeedCategoriesService } from './modules/seed-categories.service';
import { SeedFormulasService } from './modules/seed-formulas.service';
import { CleanupCategoriesService } from './modules/cleanup-categories.service';
import { User } from './entities/user.entity';
import { Inquiry } from './entities/inquiry.entity';
import { Category } from './entities/category.entity';
import { CategoryRow } from './entities/category-row.entity';
import { Formula } from './entities/formula.entity';
import { Component } from './entities/component.entity';
import { DatabaseConfig } from './config/database.config';
import { DynamicCategoryModule } from './modules/dynamic-category/dynamic-category.module';
import { FormulaModule } from './modules/formula.module';
import { ComponentModule } from './modules/component.module';
import { AuthModule as UserAuthModule } from './modules/auth/auth.module';
import { InquiryModule } from './modules/inquiry/inquiry.module';

@Module({
  imports: [
    TypeOrmModule.forRoot(DatabaseConfig),
    TypeOrmModule.forFeature([User, Inquiry, Category, CategoryRow, Formula, Component]),
    AuthModule,
    AdminModule,
    PublicModule,
    DynamicCategoryModule,
    FormulaModule,
    ComponentModule,
    UserAuthModule,
    InquiryModule,
  ],
  controllers: [AppController],
  providers: [AppService, SeedService, SeedCategoriesService, SeedFormulasService, CleanupCategoriesService],
})
export class AppModule {}
