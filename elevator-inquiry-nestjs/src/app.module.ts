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
import { Motor } from './entities/motor.entity';
import { Sheave } from './entities/sheave.entity';
import { Rope } from './entities/rope.entity';
import { Liner } from './entities/liner.entity';
import { Switch } from './entities/switch.entity';
import { Drive } from './entities/drive.entity';
import { Inquiry } from './entities/inquiry.entity';
import { Category } from './entities/category.entity';
import { CategoryRow } from './entities/category-row.entity';
import { Formula } from './entities/formula.entity';
import { LookupTable } from './entities/lookup-table.entity';
import { DatabaseConfig } from './config/database.config';
import { DynamicCategoryModule } from './modules/dynamic-category/dynamic-category.module';
import { FormulaModule } from './modules/formula.module';

@Module({
  imports: [
    TypeOrmModule.forRoot(DatabaseConfig),
    TypeOrmModule.forFeature([User, Motor, Sheave, Rope, Liner, Switch, Drive, Inquiry, Category, CategoryRow, Formula, LookupTable]),
    AuthModule,
    AdminModule,
    PublicModule,
    DynamicCategoryModule,
    FormulaModule,
  ],
  controllers: [AppController],
  providers: [AppService, SeedService, SeedCategoriesService, SeedFormulasService, CleanupCategoriesService],
})
export class AppModule {}
