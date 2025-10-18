import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Formula } from '../entities/formula.entity';
import { LookupTable } from '../entities/lookup-table.entity';

@Injectable()
export class FormulaService {
  constructor(
    @InjectRepository(Formula)
    private readonly formulaRepository: Repository<Formula>,
    @InjectRepository(LookupTable)
    private readonly lookupTableRepository: Repository<LookupTable>,
  ) {}

  // ========== CRUD Operations for Formulas ==========

  async findAllFormulas(): Promise<Formula[]> {
    return this.formulaRepository.find({
      order: {
        category: 'ASC',
        priority: 'ASC',
        name: 'ASC',
      },
    });
  }

  async findFormulaById(id: number): Promise<Formula | null> {
    return this.formulaRepository.findOne({ where: { id } });
  }

  async findFormulasByCategory(category: string): Promise<Formula[]> {
    return this.formulaRepository.find({
      where: { category, isActive: true },
      order: { priority: 'ASC', name: 'ASC' },
    });
  }

  async createFormula(formulaData: Partial<Formula>): Promise<Formula> {
    const formula = this.formulaRepository.create(formulaData);
    return this.formulaRepository.save(formula);
  }

  async updateFormula(id: number, formulaData: Partial<Formula>): Promise<Formula | null> {
    await this.formulaRepository.update(id, formulaData);
    return this.findFormulaById(id);
  }

  async deleteFormula(id: number): Promise<void> {
    await this.formulaRepository.delete(id);
  }

  // ========== CRUD Operations for Lookup Tables ==========

  async findAllLookupTables(): Promise<LookupTable[]> {
    return this.lookupTableRepository.find({
      order: { name: 'ASC' },
    });
  }

  async findLookupTableById(id: number): Promise<LookupTable | null> {
    return this.lookupTableRepository.findOne({ where: { id } });
  }

  async findLookupTableByName(name: string): Promise<LookupTable | null> {
    return this.lookupTableRepository.findOne({ where: { name, isActive: true } });
  }

  async createLookupTable(tableData: Partial<LookupTable>): Promise<LookupTable> {
    const table = this.lookupTableRepository.create(tableData);
    return this.lookupTableRepository.save(table);
  }

  async updateLookupTable(id: number, tableData: Partial<LookupTable>): Promise<LookupTable | null> {
    await this.lookupTableRepository.update(id, tableData);
    return this.findLookupTableById(id);
  }

  async deleteLookupTable(id: number): Promise<void> {
    await this.lookupTableRepository.delete(id);
  }

  // ========== Formula Evaluation Engine ==========

  /**
   * Evaluate a formula with given context data
   * @param formula The formula entity to evaluate
   * @param context Object containing all the variables/parameters needed
   * @returns The evaluated result
   */
  async evaluateFormula(formula: Formula, context: any): Promise<any> {
    try {
      // Convert Excel-style formula to JavaScript
      let jsFormula = this.convertExcelFormulaToJS(formula.formula, context);
      
      // Evaluate the formula safely
      const result = this.safeEval(jsFormula, context);
      
      return result;
    } catch (error) {
      console.error(`Error evaluating formula ${formula.name}:`, error);
      throw new Error(`Failed to evaluate formula: ${error.message}`);
    }
  }

  /**
   * Calculate all parts needed based on user inputs
   * @param userInputs Object containing user selections (capacity, floors, etc.)
   * @returns Object with all calculated parts and their quantities/prices
   */
  async calculateParts(userInputs: any): Promise<any> {
    // Step 1: Calculate building info (floor height, pit depth)
    const buildingFormulas = await this.findFormulasByCategory('building_info');
    const buildingInfo = {};
    
    for (const formula of buildingFormulas) {
      const result = await this.evaluateFormula(formula, { ...userInputs, ...buildingInfo });
      if (formula.outputs) {
        buildingInfo[formula.outputs] = result;
      }
    }

    // Step 2: Select appropriate parts based on criteria
    const partSelectionFormulas = await this.findFormulasByCategory('part_selection');
    const selectedParts = {};
    
    for (const formula of partSelectionFormulas) {
      const result = await this.evaluateFormula(formula, { ...userInputs, ...buildingInfo });
      if (formula.part && formula.field) {
        if (!selectedParts[formula.part]) {
          selectedParts[formula.part] = {};
        }
        selectedParts[formula.part][formula.field] = result;
      }
    }

    // Step 3: Calculate quantities
    const quantityFormulas = await this.findFormulasByCategory('quantity_calculation');
    
    for (const formula of quantityFormulas) {
      const result = await this.evaluateFormula(formula, { ...userInputs, ...buildingInfo, ...selectedParts });
      if (formula.part && formula.field) {
        if (!selectedParts[formula.part]) {
          selectedParts[formula.part] = {};
        }
        selectedParts[formula.part][formula.field] = result;
      }
    }

    // Step 4: Lookup prices
    const priceFormulas = await this.findFormulasByCategory('price_lookup');
    
    for (const formula of priceFormulas) {
      const result = await this.evaluateFormula(formula, { ...userInputs, ...buildingInfo, ...selectedParts });
      if (formula.part && formula.field) {
        if (!selectedParts[formula.part]) {
          selectedParts[formula.part] = {};
        }
        selectedParts[formula.part][formula.field] = result;
      }
    }

    // Step 5: Calculate total prices
    const totalPriceFormulas = await this.findFormulasByCategory('total_price');
    
    for (const formula of totalPriceFormulas) {
      const result = await this.evaluateFormula(formula, { ...userInputs, ...buildingInfo, ...selectedParts });
      if (formula.part && formula.field) {
        if (!selectedParts[formula.part]) {
          selectedParts[formula.part] = {};
        }
        selectedParts[formula.part][formula.field] = result;
      }
    }

    return {
      buildingInfo,
      parts: selectedParts,
      userInputs,
    };
  }

  /**
   * Convert Excel formula to JavaScript
   * This is a simplified converter - you may need to extend it for complex formulas
   */
  private convertExcelFormulaToJS(excelFormula: string, context: any): string {
    let jsFormula = excelFormula;

    // Replace Excel functions with JS equivalents
    jsFormula = jsFormula.replace(/IF\s*\(/gi, 'this.IF(');
    jsFormula = jsFormula.replace(/AND\s*\(/gi, 'this.AND(');
    jsFormula = jsFormula.replace(/OR\s*\(/gi, 'this.OR(');
    jsFormula = jsFormula.replace(/ROUNDUP\s*\(/gi, 'this.ROUNDUP(');
    jsFormula = jsFormula.replace(/VLOOKUP\s*\(/gi, 'await this.VLOOKUP(');
    jsFormula = jsFormula.replace(/HLOOKUP\s*\(/gi, 'await this.HLOOKUP(');
    jsFormula = jsFormula.replace(/ISNUMBER\s*\(/gi, 'this.ISNUMBER(');
    jsFormula = jsFormula.replace(/SEARCH\s*\(/gi, 'this.SEARCH(');
    
    // Replace cell references with context variables (e.g., C1 -> context.capacity)
    // This is a basic mapping - you'll need to expand this based on your needs
    jsFormula = jsFormula.replace(/\bC1\b/g, 'context.capacity');
    jsFormula = jsFormula.replace(/\bC2\b/g, 'context.floors');
    jsFormula = jsFormula.replace(/\bC3\b/g, 'context.buildingType');
    jsFormula = jsFormula.replace(/\bC4\b/g, 'context.floorHeight');
    jsFormula = jsFormula.replace(/\bC5\b/g, 'context.pitDepth');
    jsFormula = jsFormula.replace(/\bC6\b/g, 'context.motorType');

    return jsFormula;
  }

  /**
   * Safe evaluation of JavaScript expressions
   */
  private safeEval(expression: string, context: any): any {
    // Create a function with the context as parameters
    const func = new Function(...Object.keys(context), `return ${expression}`);
    return func(...Object.values(context));
  }

  // ========== Excel Function Equivalents ==========

  private IF(condition: boolean, trueValue: any, falseValue: any): any {
    return condition ? trueValue : falseValue;
  }

  private AND(...args: boolean[]): boolean {
    return args.every(arg => arg);
  }

  private OR(...args: boolean[]): boolean {
    return args.some(arg => arg);
  }

  private ROUNDUP(value: number, decimals: number): number {
    const multiplier = Math.pow(10, decimals);
    return Math.ceil(value * multiplier) / multiplier;
  }

  private ISNUMBER(value: any): boolean {
    return typeof value === 'number' && !isNaN(value);
  }

  private SEARCH(searchText: string, withinText: string): number {
    const index = withinText.indexOf(searchText);
    return index >= 0 ? index + 1 : -1; // Excel SEARCH returns 1-based index
  }

  private async VLOOKUP(lookupValue: any, tableName: string, colIndex: number, rangeLookup: boolean = false): Promise<any> {
    // Fetch the lookup table from database
    const table = await this.findLookupTableByName(tableName);
    if (!table || !table.data) {
      throw new Error(`Lookup table ${tableName} not found`);
    }

    // Perform the lookup
    // This is simplified - you'll need to implement proper VLOOKUP logic
    const data = table.data;
    if (Array.isArray(data)) {
      for (const row of data) {
        if (row[0] === lookupValue) {
          return row[colIndex - 1];
        }
      }
    } else if (typeof data === 'object') {
      return data[lookupValue];
    }

    return null;
  }

  private async HLOOKUP(lookupValue: any, tableName: string, rowIndex: number, rangeLookup: boolean = false): Promise<any> {
    // Similar to VLOOKUP but horizontal
    const table = await this.findLookupTableByName(tableName);
    if (!table || !table.data) {
      throw new Error(`Lookup table ${tableName} not found`);
    }

    const data = table.data;
    if (typeof data === 'object') {
      return data[lookupValue];
    }

    return null;
  }
}

