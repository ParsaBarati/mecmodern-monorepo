import { Controller, Post, Body } from '@nestjs/common';
import { FormulaService } from './formula.service';

@Controller('api/public/formulas')
export class PublicFormulaController {
  constructor(private readonly formulaService: FormulaService) {}

  /**
   * Public endpoint for calculating parts based on user inputs
   * No authentication required
   */
  @Post('calculate-parts')
  async calculateParts(@Body() userInputs: any): Promise<any> {
    try {
      const result = await this.formulaService.calculateParts(userInputs);
      return {
        success: true,
        data: result,
      };
    } catch (error) {
      return {
        success: false,
        error: error.message,
      };
    }
  }

  /**
   * Get all active formulas for inspection (no sensitive data)
   */
  @Post('list')
  async listFormulas(): Promise<any> {
    try {
      const formulas = await this.formulaService.findAllFormulas();
      return {
        success: true,
        data: formulas.filter(f => f.isActive).map(f => ({
          id: f.id,
          name: f.name,
          category: f.category,
          description: f.description,
        })),
      };
    } catch (error) {
      return {
        success: false,
        error: error.message,
      };
    }
  }
}

