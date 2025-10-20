import { Controller, Post, Body, Logger } from '@nestjs/common';
import { FormulaService } from './formula.service';
import { FormulaEvaluatorService } from './formula-evaluator.service';
import { CalculatePartsDto } from './dto/calculate-parts.dto';

@Controller('api/public/formulas')
export class PublicFormulaController {
  private readonly logger = new Logger(PublicFormulaController.name);

  constructor(
    private readonly formulaService: FormulaService,
    private readonly formulaEvaluator: FormulaEvaluatorService,
  ) {}

  /**
   * Public endpoint for calculating parts based on user inputs
   * No authentication required
   */
  @Post('calculate-parts')
  async calculateParts(@Body() inputs: CalculatePartsDto): Promise<any> {
    try {
      this.logger.log('Received calculate-parts request');
      this.logger.debug(`Input data: ${JSON.stringify(inputs)}`);

      // Validate required fields
      if (!inputs.capacity || !inputs.floors || !inputs.buildingType) {
        return {
          success: false,
          error: 'Missing required fields: capacity, floors, buildingType',
        };
      }

      // If stops not provided, default to floors
      if (!inputs.stops) {
        inputs.stops = inputs.floors;
      }

      // Evaluate formulas
      const result = await this.formulaEvaluator.evaluateAll(inputs);

      return result;
    } catch (error) {
      this.logger.error(`Calculate parts error: ${error.message}`);
      return {
        success: false,
        data: {
          building_info: {},
          parts: {},
          totals: { totalQuantity: 0, totalPrice: 0 },
        },
        errors: [error.message],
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
          targetSection: f.targetSection,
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

