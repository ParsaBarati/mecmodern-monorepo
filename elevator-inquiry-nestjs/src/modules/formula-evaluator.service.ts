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
   */
  async evaluateAll(inputs: CalculatePartsInput): Promise<CalculationResult> {
    const errors: string[] = [];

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
          const data = JSON.parse(table.data);
          lookupTablesMap.set(table.name, data);
          this.logger.debug(`Loaded lookup table: ${table.name}`);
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
            `[${i + 1}/${sortedFormulas.length}] Evaluating: ${formula.name} (${formula.cell})`,
          );

          const result = this.evaluateFormula(formula, context, lookupTablesMap);

          // Store result in context using the outputs field
          if (formula.outputs) {
            context.set(formula.outputs, result);
            this.logger.debug(`  → Stored as "${formula.outputs}": ${result}`);
          }

          // Store result in context using cell reference
          if (formula.cell) {
            context.set(formula.cell, result);
          }

          // Categorize results
          if (formula.category === 'building_info') {
            buildingInfo[formula.outputs || formula.name] = result;
          } else if (formula.part && formula.field) {
            if (!parts[formula.part]) {
              parts[formula.part] = {};
            }
            parts[formula.part][formula.field] = result;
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
      throw new Error(`${error.message} (cell: ${formula.cell})`);
    }
  }

  /**
   * Resolve formula dependencies and return sorted list
   * Uses topological sort to determine execution order
   */
  resolveDependencies(formulas: Formula[]): Formula[] {
    // Build dependency graph
    const graph = new Map<string, Set<string>>();
    const formulaMap = new Map<string, Formula>();

    // Initialize graph
    for (const formula of formulas) {
      const outputKey = formula.outputs || formula.cell || formula.name;
      formulaMap.set(outputKey, formula);
      graph.set(outputKey, new Set());
    }

    // Build edges (dependencies)
    for (const formula of formulas) {
      const outputKey = formula.outputs || formula.cell || formula.name;
      const dependencies = new Set<string>();

      // Parse inputs to find dependencies
      if (formula.inputs && Array.isArray(formula.inputs)) {
        for (const input of formula.inputs) {
          // Check if input is a cell reference or outputs from another formula
          for (const [key] of formulaMap) {
            const otherFormula = formulaMap.get(key);
            if (
              otherFormula &&
              (otherFormula.cell === input || otherFormula.outputs === input)
            ) {
              dependencies.add(key);
            }
          }
        }
      }

      // Also check formula string for cell references
      const cellRefs = this.formulaParser.extractCellReferences(formula.formula);
      for (const cellRef of cellRefs) {
        for (const [key] of formulaMap) {
          const otherFormula = formulaMap.get(key);
          if (otherFormula && otherFormula.cell === cellRef) {
            dependencies.add(key);
          }
        }
      }

      graph.set(outputKey, dependencies);
    }

    // Topological sort using Kahn's algorithm
    const sorted: Formula[] = [];
    const inDegree = new Map<string, number>();

    // Calculate in-degrees
    for (const [node] of graph) {
      inDegree.set(node, 0);
    }

    for (const [, dependencies] of graph) {
      for (const dep of dependencies) {
        inDegree.set(dep, (inDegree.get(dep) || 0) + 1);
      }
    }

    // Queue of nodes with no dependencies
    const queue: string[] = [];
    for (const [node, degree] of inDegree) {
      if (degree === 0) {
        queue.push(node);
      }
    }

    // Process queue
    while (queue.length > 0) {
      const node = queue.shift()!;
      const formula = formulaMap.get(node);
      if (formula) {
        sorted.push(formula);
      }

      const dependencies = graph.get(node) || new Set();
      for (const dep of dependencies) {
        const newDegree = (inDegree.get(dep) || 0) - 1;
        inDegree.set(dep, newDegree);
        if (newDegree === 0) {
          queue.push(dep);
        }
      }
    }

    // If not all formulas are sorted, there's a circular dependency
    if (sorted.length < formulas.length) {
      this.logger.warn(
        `Circular dependency detected or unresolved dependencies. Sorted ${sorted.length}/${formulas.length} formulas`,
      );
      // Add remaining formulas in priority order
      const remaining = formulas.filter((f) => !sorted.includes(f));
      sorted.push(...remaining);
    }

    return sorted;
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

