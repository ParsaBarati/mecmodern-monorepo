import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Formula } from '../entities/formula.entity';
import { LookupTable } from '../entities/lookup-table.entity';
import { FormulaService } from './formula.service';
import { FormulaController } from './formula.controller';
import { PublicFormulaController } from './public-formula.controller';
import { SeedFormulasService } from './seed-formulas.service';

@Module({
  imports: [TypeOrmModule.forFeature([Formula, LookupTable])],
  controllers: [FormulaController, PublicFormulaController],
  providers: [FormulaService, SeedFormulasService],
  exports: [FormulaService],
})
export class FormulaModule {}

