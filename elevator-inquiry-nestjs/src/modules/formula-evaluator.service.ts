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
  doorType?: string; // 'auto' | 'semi'
  heights?: Array<{ floor: number; height: number }>;
  hasEngineRoom?: string; // 'yes' | 'no' - whether building has engine room
  selectedRailUnitPrice?: number; // Rail unit price from category
  railUnit?: string; // Rail unit (متر، شاخه، etc.)
  railType?: string; // Rail type selection (e.g., T5T9, T5T16, T9T16)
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
      const lookupTablesMap = new Map<string, any>();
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

      const buildingTypeHeights = lookupTablesMap.get('buildingTypeHeights') as Record<string, number> | undefined;
      let defaultFloorHeight: number | undefined;

      if (buildingTypeHeights && typeof inputs.buildingType === 'string') {
        const trimmedType = inputs.buildingType.trim();
        const directMatch = buildingTypeHeights[trimmedType];
        if (typeof directMatch === 'number') {
          defaultFloorHeight = directMatch;
        } else {
          const buildingTypeFallbacks: Record<string, string> = {
            residential: 'مسکونی',
            office: 'اداری',
            commercial: 'تجاری',
            hospital: 'بیمارستان',
          };
          const normalizedType = trimmedType.toLowerCase();
          const fallbackKey = buildingTypeFallbacks[normalizedType];
          if (fallbackKey && typeof buildingTypeHeights[fallbackKey] === 'number') {
            defaultFloorHeight = buildingTypeHeights[fallbackKey];
          }
        }
      }

      if (defaultFloorHeight !== undefined) {
        context.set('defaultFloorHeight', defaultFloorHeight);
      }
      if (inputs.speed) {
        context.set('speed', inputs.speed);
      }
      if (inputs.mechanicalCategory) {
        context.set('mechanicalCategory', inputs.mechanicalCategory);
      }
      if (inputs.doorType) {
        context.set('doorType', inputs.doorType);
        this.logger.log(`Door type: ${inputs.doorType}`);
      }
      if (inputs.hasEngineRoom) {
        context.set('hasEngineRoom', inputs.hasEngineRoom);
        this.logger.log(`Has engine room: ${inputs.hasEngineRoom}`);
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
      if (inputs.railType) {
        context.set('railType', inputs.railType);
        this.logger.log(`Rail type: ${inputs.railType}`);
      }

      // Initialize custom height context defaults
      context.set('hasCustomHeights', false);
      context.set('totalCustomHeights', 0);
      context.set('customHeightsCount', 0);

      // Calculate custom heights metadata
      if (inputs.heights && inputs.heights.length > 0) {
        const stopsCount = inputs.stops || inputs.floors || 0;
        const maxIndexedFloors = Math.max(0, stopsCount - 1);

        const processedHeights = inputs.heights
          .filter(h => h && typeof h.height === 'number' && !Number.isNaN(h.height))
          .map(h => ({
            floor: typeof h.floor === 'number' ? h.floor : 0,
            height: Number(h.height),
          }))
          .sort((a, b) => a.floor - b.floor);

        const limitedHeights = processedHeights.filter(entry => {
          if (maxIndexedFloors === 0) {
            return true;
          }
          if (entry.floor > 0) {
            return entry.floor <= maxIndexedFloors;
          }
          return true;
        });

        if (limitedHeights.length > 0) {
          const totalCustomHeights = limitedHeights.reduce((sum, entry) => sum + entry.height, 0);
          const avgHeight = totalCustomHeights / limitedHeights.length;

          context.set('heights', limitedHeights);
          context.set('calculatedAvgHeight', avgHeight);
          context.set('totalCustomHeights', Number(totalCustomHeights.toFixed(4)));
          context.set('customHeightsCount', limitedHeights.length);

          if (defaultFloorHeight !== undefined) {
            const expectedDefaultTotal = defaultFloorHeight * Math.max(0, stopsCount - 1);
            const hasCustomHeights =
              Math.abs(totalCustomHeights - expectedDefaultTotal) > 0.01;

            context.set('hasCustomHeights', hasCustomHeights);
            this.logger.log(
              `Custom heights detected: total=${totalCustomHeights}, defaultTotal=${expectedDefaultTotal}, diff=${totalCustomHeights - expectedDefaultTotal}`,
            );
          } else {
            context.set('hasCustomHeights', true);
          }
        }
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
            
            // Special logging for important calculated values
            if (formula.targetField === 'railQuantity') {
              this.logger.log(`  ✓ railQuantity calculated and stored: ${result}`);
            }
          } else {
            this.logger.debug(`  → Stored as "${formula.name}": ${result}`);
          }
          
          // Categorize results (new formula structure)
          if (formula.targetSection === 'building_info') {
            buildingInfo[formula.targetField || formula.name] = result;
            this.logger.debug(`  → Stored in building_info: ${formula.targetField || formula.name} = ${result}`);
          } else if (formula.targetField) {
            if (!parts[formula.targetSection]) {
              parts[formula.targetSection] = {};
            }
            parts[formula.targetSection][formula.targetField] = result;
            this.logger.debug(`  → Stored in parts.${formula.targetSection}: ${formula.targetField} = ${result}`);
          } else {
            this.logger.warn(`  → Formula "${formula.name}" has no targetField, result not stored in parts`);
          }
        } catch (error) {
          const errorMsg = `Formula "${formula.name}" failed: ${error.message}`;
          this.logger.error(errorMsg);
          errors.push(errorMsg);
        }
      }

      // 6. Select correct pitDepth based on hasEngineRoom
      const hasEngineRoom = inputs.hasEngineRoom === 'yes';
      if (hasEngineRoom && buildingInfo.pitDepth !== undefined) {
        // Use pitDepth (with machine room)
        buildingInfo.pitDepth = buildingInfo.pitDepth;
        this.logger.log(`Using pitDepth (with machine room): ${buildingInfo.pitDepth}`);
      } else if (!hasEngineRoom && buildingInfo.pitDepthNoMachineRoom !== undefined) {
        // Use pitDepthNoMachineRoom (without machine room)
        buildingInfo.pitDepth = buildingInfo.pitDepthNoMachineRoom;
        this.logger.log(`Using pitDepthNoMachineRoom (without machine room): ${buildingInfo.pitDepth}`);
      } else if (buildingInfo.pitDepth !== undefined) {
        // Fallback to pitDepth if pitDepthNoMachineRoom is not available
        this.logger.log(`Using pitDepth as fallback: ${buildingInfo.pitDepth}`);
      }

      // 7. Calculate totals
      const totals = this.calculateTotals(parts);

      // 8. Return results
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
    lookupTables: Map<string, any>,
  ): any {
    try {
      // If variableMappings exist, we need to replace Persian names with English names in the formula
      if (formula.variableMappings && Object.keys(formula.variableMappings).length > 0) {
        let processedFormula = formula.formula;
        
        // Replace Persian variable names with English names in the formula
        for (const [persianVarName, mapping] of Object.entries(formula.variableMappings)) {
          // Determine the English variable name
          let englishVarName: string;
          
          if (mapping.source === 'calculated' && mapping.sourceField) {
            // Use sourceField (English name) from component
            englishVarName = mapping.sourceField;
          } else if (mapping.source === 'userInput') {
            // For userInput, try to find the English name from common mappings
            // If varName contains Persian, try to find the English equivalent
            const englishMappings: Record<string, string> = {
              'نوع درب': 'doorType',
              'درب طبقه اتومات': 'doorType', // doorType = 'auto' means automatic
              'تعداد توقف': 'stops',
              'تعداد طبقات': 'floors',
              'ظرفیت': 'capacity',
              'سرعت': 'speed',
              'نوع کاربری ساختمان': 'buildingType',
              'ارتفاع میانگین طبقات': 'floorHeight',
              'طول چاله آسانسور': 'pitDepth',
              'تعداد ریل': 'railQuantity',
              'تعداد ریل ها': 'railQuantity',
            };
            
            // Try exact match or partial match
            englishVarName = englishMappings[persianVarName] || persianVarName;
          } else if (mapping.source === 'category' && mapping.sourceField) {
            englishVarName = mapping.sourceField;
          } else {
            // Fallback: keep original name
            englishVarName = persianVarName;
          }
          
          // Replace Persian name with English name in formula (using word boundaries)
          // Escape special regex characters in the Persian name
          const escapedPersianName = persianVarName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
          const regex = new RegExp(`\\b${escapedPersianName}\\b`, 'g');
          processedFormula = processedFormula.replace(regex, englishVarName);
          
          // Special handling for doorType: convert "= true" to "= 'auto'" when variable is doorType
          if (englishVarName === 'doorType' && persianVarName.includes('اتومات')) {
            processedFormula = processedFormula.replace(/doorType\s*=\s*true/gi, "doorType = 'auto'");
            processedFormula = processedFormula.replace(/doorType\s*==\s*true/gi, "doorType == 'auto'");
            this.logger.debug(`Converted doorType = true to doorType = 'auto'`);
          }
          
          this.logger.debug(`Replaced "${persianVarName}" with "${englishVarName}" in formula`);
        }
        
        // Now evaluate the formula with English variable names
        // But we need to get values from context using the correct English names
        const contextForFormula = new Map<string, any>();
        
        // Copy all existing context values
        context.forEach((value, key) => {
          contextForFormula.set(key, value);
        });
        
        // Add values for variables based on mappings
        for (const [persianVarName, mapping] of Object.entries(formula.variableMappings)) {
          let value: any;
          let englishVarName: string;
          
          if (mapping.source === 'calculated' && mapping.sourceField) {
            englishVarName = mapping.sourceField;
            value = context.get(mapping.sourceField) || context.get(persianVarName);
            
            // If calculated variable is missing, log warning and use 0 as default
            // This allows formulas with conditional checks (e.g., if(railQuantity > 0, ...)) to work
            if (value === undefined) {
              this.logger.warn(
                `Calculated variable "${englishVarName}" (${persianVarName}) not found in context for formula "${formula.name}". ` +
                `Available context keys: ${Array.from(context.keys()).join(', ')}. Using default value 0.`
              );
              value = 0;
            }
          } else if (mapping.source === 'userInput') {
            const englishMappings: Record<string, string> = {
              'نوع درب': 'doorType',
              'درب طبقه اتومات': 'doorType',
              'تعداد توقف': 'stops',
              'تعداد طبقات': 'floors',
              'ظرفیت': 'capacity',
              'سرعت': 'speed',
              'نوع کاربری ساختمان': 'buildingType',
            };
            englishVarName = englishMappings[persianVarName] || persianVarName;
            value = context.get(englishVarName);
            
            // Log warning if userInput variable is missing
            if (value === undefined) {
              this.logger.warn(
                `User input variable "${englishVarName}" (${persianVarName}) not found in context for formula "${formula.name}"`
              );
            }
          } else if (mapping.source === 'category' && mapping.sourceField) {
            englishVarName = mapping.sourceField;
            value = context.get(mapping.sourceField);
            
            if (value === undefined) {
              this.logger.warn(
                `Category variable "${englishVarName}" (${persianVarName}) not found in context for formula "${formula.name}"`
              );
            }
          } else {
            englishVarName = persianVarName;
            value = context.get(persianVarName);
          }
          
          // Set the value in context using the English name (for formula evaluation)
          // Always set the value, even if undefined, to ensure the variable exists in the context
          // This prevents "variable is not defined" errors during evaluation
          contextForFormula.set(englishVarName, value !== undefined ? value : 0);
          this.logger.debug(`Variable ${englishVarName} = ${value !== undefined ? value : 0} (mapped from "${persianVarName}", source: ${mapping.source})`);
        }
        
        return this.formulaParser.parseAndEvaluate(
          processedFormula,
          contextForFormula,
          lookupTables,
        );
      } else {
        // No variable mappings, use original formula
        return this.formulaParser.parseAndEvaluate(
          formula.formula,
          context,
          lookupTables,
        );
      }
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

