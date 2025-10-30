import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Formula } from '../entities/formula.entity';
import { LookupTable } from '../entities/lookup-table.entity';
import { FormulaParserService } from './formula-parser.service';

export interface CalculationResult {
  success: boolean;
  data: {
    building_info: Record<string, any>;
    parts: Record<string, any>;
    totals: {
      totalQuantity: number;
      totalPrice: number;
    };
  };
  errors?: string[];
}

export interface CalculatePartsInput {
  capacity: number;
  floors: number;
  stops?: number;
  pitDepth?: number;
  buildingType: string;
  speed?: number;
  mechanicalCategory?: string;
  heights?: Array<{ floor: number; height: number }>;
  selectedRailUnitPrice?: number; // Rail unit price from category
  railUnit?: string; // Rail unit (متر، شاخه، etc.)
}

@Injectable()
export class FormulaEvaluatorService {
  private readonly logger = new Logger(FormulaEvaluatorService.name);

  constructor(
    @InjectRepository(Formula)
    private readonly formulaRepository: Repository<Formula>,
    @InjectRepository(LookupTable)
    private readonly lookupTableRepository: Repository<LookupTable>,
    private readonly formulaParser: FormulaParserService,
  ) {}

  /**
   * Evaluate all formulas with the given inputs
   * DEPRECATED: This method is for Excel-imported formulas only
   * New formulas should use the admin panel and FormulaParserService.evaluateFormulaWithMappings
   */
  async evaluateAll(inputs: CalculatePartsInput): Promise<CalculationResult> {
    const errors: string[] = [];
    
    this.logger.warn('⚠️  WARNING: evaluateAll is deprecated. Please use the new formula system through admin panel.');

    try {
      this.logger.log('Starting formula evaluation...');
      this.logger.debug(`Inputs: ${JSON.stringify(inputs)}`);

      // 1. Load active formulas and lookup tables
      const formulas = await this.formulaRepository.find({
        where: { isActive: true },
        order: { priority: 'ASC' },
      });

      this.logger.log(`Loaded ${formulas.length} active formulas`);

      const lookupTables = await this.lookupTableRepository.find({
        where: { isActive: true },
      });

      this.logger.log(`Loaded ${lookupTables.length} lookup tables`);

      // 2. Prepare lookup tables map
      const lookupTablesMap = new Map<string, any[][]>();
      for (const table of lookupTables) {
        try {
          // table.data is already an object (simple-json type in TypeORM)
          // Only parse if it's a string
          const data = typeof table.data === 'string' ? JSON.parse(table.data) : table.data;
          lookupTablesMap.set(table.name, data);
          this.logger.debug(`Loaded lookup table: ${table.name} with data:`, data);
        } catch (error) {
          this.logger.error(`Failed to parse lookup table ${table.name}: ${error.message}`);
          errors.push(`Failed to load lookup table: ${table.name}`);
        }
      }

      // 3. Initialize calculation context with user inputs
      const context = new Map<string, any>();
      context.set('capacity', inputs.capacity);
      context.set('floors', inputs.floors);
      context.set('stops', inputs.stops || inputs.floors); // Default to floors if stops not provided
      
      // If user provided pitDepth, use it; otherwise it will be calculated by formulas
      if (inputs.pitDepth && inputs.pitDepth > 0) {
        context.set('pitDepth', inputs.pitDepth);
        this.logger.log(`User provided pitDepth: ${inputs.pitDepth}`);
      }
      
      context.set('buildingType', inputs.buildingType);
      if (inputs.speed) {
        context.set('speed', inputs.speed);
      }
      if (inputs.mechanicalCategory) {
        context.set('mechanicalCategory', inputs.mechanicalCategory);
      }
      
      // Add rail data for formula calculations
      if (inputs.selectedRailUnitPrice) {
        context.set('selectedRailUnitPrice', inputs.selectedRailUnitPrice);
        this.logger.log(`Rail unit price: ${inputs.selectedRailUnitPrice}`);
      }
      if (inputs.railUnit) {
        context.set('railUnit', inputs.railUnit);
        this.logger.log(`Rail unit: ${inputs.railUnit}`);
      }

      // Calculate average height from heights array
      if (inputs.heights && inputs.heights.length > 0) {
        const avgHeight =
          inputs.heights.reduce((sum, h) => sum + h.height, 0) /
          inputs.heights.length;
        context.set('heights', inputs.heights);
        context.set('calculatedAvgHeight', avgHeight);
      }

      // Store lookup tables in context
      lookupTablesMap.forEach((data, name) => {
        context.set(`__table__${name}`, data);
      });

      // 4. Resolve dependencies and sort formulas
      const sortedFormulas = this.resolveDependencies(formulas);
      this.logger.log(`Sorted ${sortedFormulas.length} formulas by dependencies`);

      // 5. Evaluate formulas in order
      const buildingInfo: Record<string, any> = {};
      const parts: Record<string, any> = {};

      for (let i = 0; i < sortedFormulas.length; i++) {
        const formula = sortedFormulas[i];

        try {
          this.logger.debug(
            `[${i + 1}/${sortedFormulas.length}] Evaluating: ${formula.name}`,
          );

          const result = this.evaluateFormula(formula, context, lookupTablesMap);

          // Store result with both formula name AND targetField for future formulas to reference
          context.set(formula.name, result);
          if (formula.targetField && formula.targetField !== formula.name) {
            context.set(formula.targetField, result);
            this.logger.debug(`  → Stored as both "${formula.name}" and "${formula.targetField}": ${result}`);
          } else {
            this.logger.debug(`  → Stored as "${formula.name}": ${result}`);
          }
          
          // Categorize results (new formula structure)
          if (formula.targetSection === 'building_info') {
            buildingInfo[formula.targetField || formula.name] = result;
          } else if (formula.targetField) {
            if (!parts[formula.targetSection]) {
              parts[formula.targetSection] = {};
            }
            parts[formula.targetSection][formula.targetField] = result;
          }
        } catch (error) {
          const errorMsg = `Formula "${formula.name}" failed: ${error.message}`;
          this.logger.error(errorMsg);
          errors.push(errorMsg);
        }
      }

      // 6. Calculate totals
      const totals = this.calculateTotals(parts);

      // 7. Return results
      const result: CalculationResult = {
        success: errors.length === 0,
        data: {
          building_info: buildingInfo,
          parts,
          totals,
        },
        errors: errors.length > 0 ? errors : undefined,
      };

      this.logger.log('Formula evaluation completed');
      this.logger.debug(`Result parts: ${JSON.stringify(parts)}`);
      this.logger.debug(`Result parts.summary: ${JSON.stringify(parts.summary || {})}`);
      return result;
    } catch (error) {
      this.logger.error(`Formula evaluation failed: ${error.message}`);
      return {
        success: false,
        data: {
          building_info: {},
          parts: {},
          totals: { totalQuantity: 0, totalPrice: 0 },
        },
        errors: [error.message, ...errors],
      };
    }
  }

  /**
   * Evaluate a single formula
   */
  private evaluateFormula(
    formula: Formula,
    context: Map<string, any>,
    lookupTables: Map<string, any[][]>,
  ): any {
    try {
      return this.formulaParser.parseAndEvaluate(
        formula.formula,
        context,
        lookupTables,
      );
    } catch (error) {
      throw new Error(`${error.message} (formula: ${formula.name})`);
    }
  }

  /**
   * Resolve formula dependencies and return sorted list
   * Uses topological sort to determine execution order
   * DEPRECATED: Simple implementation for new formula system
   */
  resolveDependencies(formulas: Formula[]): Formula[] {
    // Simple implementation: just sort by priority
    // New formula system uses variableMappings instead of cell references
    return formulas.sort((a, b) => a.priority - b.priority);
    
    /* OLD IMPLEMENTATION - Disabled for new formula structure
    const graph = new Map<string, Set<string>>();
    const formulaMap = new Map<string, Formula>();

    // Initialize graph
    for (const formula of formulas) {
      const outputKey = formula.name;
      formulaMap.set(outputKey, formula);
      graph.set(outputKey, new Set());
    }

    // Build edges (dependencies) - would need variableMappings
    // ...
    
    graph.set(outputKey, dependencies);
    */
  }

  /**
   * Calculate totals from parts
   */
  private calculateTotals(parts: Record<string, any>): {
    totalQuantity: number;
    totalPrice: number;
  } {
    let totalQuantity = 0;
    let totalPrice = 0;

    for (const part of Object.values(parts)) {
      if (typeof part === 'object') {
        if (part.quantity) {
          totalQuantity += parseFloat(part.quantity) || 0;
        }
        if (part.totalPrice) {
          totalPrice += parseFloat(part.totalPrice) || 0;
        }
      }
    }

    return { totalQuantity, totalPrice };
  }
}

