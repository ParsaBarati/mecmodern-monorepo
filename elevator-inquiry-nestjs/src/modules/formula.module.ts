import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Formula } from '../entities/formula.entity';
import { LookupTable } from '../entities/lookup-table.entity';
import { Category } from '../entities/category.entity';
import { CategoryRow } from '../entities/category-row.entity';
import { Component } from '../entities/component.entity';
import { FormulaService } from './formula.service';
import { FormulaController } from './formula.controller';
import { PublicFormulaController } from './public-formula.controller';
import { SeedFormulasService } from './seed-formulas.service';
import { FormulaFunctionsService } from './formula-functions.service';
import { FormulaParserService } from './formula-parser.service';
import { FormulaEvaluatorService } from './formula-evaluator.service';

@Module({
  imports: [TypeOrmModule.forFeature([Formula, LookupTable, Category, CategoryRow, Component])],
  controllers: [FormulaController, PublicFormulaController],
  providers: [
    FormulaService,
    SeedFormulasService,
    FormulaFunctionsService,
    FormulaParserService,
    FormulaEvaluatorService,
  ],
  exports: [FormulaService, FormulaEvaluatorService],
})
export class FormulaModule {}

