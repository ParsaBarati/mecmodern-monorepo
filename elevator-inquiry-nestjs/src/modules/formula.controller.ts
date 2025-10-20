import { Controller, Get, Post, Put, Delete, Body, Param, UseGuards } from '@nestjs/common';
import { FormulaService } from './formula.service';
import { SeedFormulasService } from './seed-formulas.service';
import { Formula } from '../entities/formula.entity';
import { LookupTable } from '../entities/lookup-table.entity';
import { JwtAuthGuard } from './jwt-auth.guard';

@Controller('api/admin/formulas')
@UseGuards(JwtAuthGuard)
export class FormulaController {
  constructor(
    private readonly formulaService: FormulaService,
    private readonly seedFormulasService: SeedFormulasService,
  ) {}

  // ========== Formula Endpoints ==========

  @Get()
  async getAllFormulas(): Promise<Formula[]> {
    return this.formulaService.findAllFormulas();
  }

  @Get('metadata/variables')
  async getAvailableVariables() {
    return this.formulaService.getAvailableVariables();
  }

  @Get('metadata/sections')
  async getTargetSections() {
    return this.formulaService.getTargetSections();
  }

  @Get('metadata/calculation-types')
  async getCalculationTypes() {
    return this.formulaService.getCalculationTypes();
  }

  @Get('section/:section')
  async getFormulasBySection(@Param('section') section: string): Promise<Formula[]> {
    return this.formulaService.findFormulasBySection(section);
  }

  @Get(':id')
  async getFormulaById(@Param('id') id: number): Promise<Formula | null> {
    return this.formulaService.findFormulaById(id);
  }

  @Post()
  async createFormula(@Body() formulaData: Partial<Formula>): Promise<Formula> {
    return this.formulaService.createFormula(formulaData);
  }

  @Put(':id')
  async updateFormula(@Param('id') id: number, @Body() formulaData: Partial<Formula>): Promise<Formula | null> {
    return this.formulaService.updateFormula(id, formulaData);
  }

  @Delete(':id')
  async deleteFormula(@Param('id') id: number): Promise<void> {
    return this.formulaService.deleteFormula(id);
  }

  @Delete()
  async deleteAllFormulas(): Promise<{ count: number }> {
    return this.formulaService.deleteAllFormulas();
  }

  // ========== Lookup Table Endpoints ==========

  @Get('lookup-tables/all')
  async getAllLookupTables(): Promise<LookupTable[]> {
    return this.formulaService.findAllLookupTables();
  }

  @Get('lookup-tables/:id')
  async getLookupTableById(@Param('id') id: number): Promise<LookupTable | null> {
    return this.formulaService.findLookupTableById(id);
  }

  @Post('lookup-tables')
  async createLookupTable(@Body() tableData: Partial<LookupTable>): Promise<LookupTable> {
    return this.formulaService.createLookupTable(tableData);
  }

  @Put('lookup-tables/:id')
  async updateLookupTable(@Param('id') id: number, @Body() tableData: Partial<LookupTable>): Promise<LookupTable | null> {
    return this.formulaService.updateLookupTable(id, tableData);
  }

  @Delete('lookup-tables/:id')
  async deleteLookupTable(@Param('id') id: number): Promise<void> {
    return this.formulaService.deleteLookupTable(id);
  }

  // ========== Calculation Endpoint ==========
  // Note: This endpoint is deprecated and kept for backward compatibility
  // New formulas should use the evaluateFormulaWithMappings method

  // ========== Seed Endpoint ==========

  @Post('seed')
  async seedFormulas(): Promise<any> {
    console.log('\n\n');
    console.log('═══════════════════════════════════════════════════════════');
    console.log('🚀 [CONTROLLER] Seed endpoint called!');
    console.log('🚀 [CONTROLLER] URL: POST /api/admin/formulas/seed');
    console.log('═══════════════════════════════════════════════════════════');
    console.log('\n');
    
    try {
      console.log('🚀 [CONTROLLER] Calling seedFormulasService.seedFormulas()...');
      await this.seedFormulasService.seedFormulas();
      
      console.log('\n🎉 [CONTROLLER] Seed completed successfully!');
      return {
        success: true,
        message: 'فرمول‌ها با موفقیت بارگذاری شدند',
      };
    } catch (error) {
      console.error('\n❌ [CONTROLLER] Seed failed with error:');
      console.error('Error message:', error.message);
      console.error('Error stack:', error.stack);
      
      return {
        success: false,
        message: 'خطا در بارگذاری فرمول‌ها',
        error: error.message,
      };
    }
  }
}

