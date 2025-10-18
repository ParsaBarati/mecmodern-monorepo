import { Injectable, Logger } from '@nestjs/common';
import { FormulaFunctionsService } from './formula-functions.service';

@Injectable()
export class FormulaParserService {
  private readonly logger = new Logger(FormulaParserService.name);

  constructor(private readonly formulaFunctions: FormulaFunctionsService) {}

  /**
   * Cell reference to variable mapping
   */
  private readonly cellMapping: Record<string, string> = {
    C1: 'capacity',
    C2: 'floors',
    C3: 'buildingType',
    C4: 'average_floor_height',
    C5: 'pit_depth',
    C6: 'speed',
    C7: 'mechanicalCategory',
  };

  /**
   * Parse and evaluate an Excel formula
   * @param formula - Excel formula string (e.g., "HLOOKUP(C3,J3:U4,2,0)")
   * @param context - Calculation context with variable values
   * @param lookupTables - Available lookup tables
   */
  parseAndEvaluate(
    formula: string,
    context: Map<string, any>,
    lookupTables: Map<string, any[][]>,
  ): any {
    try {
      this.logger.debug(`Parsing formula: ${formula}`);

      // Replace cell references with context values
      let processedFormula = this.replaceCellReferences(formula, context);

      // Replace sheet references (e.g., 'ریل و خرده‌ریز'!B2:E15)
      processedFormula = this.replaceSheetReferences(
        processedFormula,
        lookupTables,
      );

      // Replace Excel functions with JavaScript equivalents
      processedFormula = this.replaceExcelFunctions(processedFormula);

      this.logger.debug(`Processed formula: ${processedFormula}`);

      // Evaluate the formula
      const result = this.evaluateExpression(processedFormula, context);

      this.logger.debug(`Formula result: ${result}`);
      return result;
    } catch (error) {
      this.logger.error(`Formula parsing error: ${error.message}`);
      throw new Error(`Failed to parse formula "${formula}": ${error.message}`);
    }
  }

  /**
   * Replace cell references (e.g., C1, C2) with context values
   */
  private replaceCellReferences(
    formula: string,
    context: Map<string, any>,
  ): string {
    let result = formula;

    // Sort by length descending to replace longer references first (e.g., C10 before C1)
    const sortedCells = Object.keys(this.cellMapping).sort(
      (a, b) => b.length - a.length,
    );

    for (const cellRef of sortedCells) {
      const variableName = this.cellMapping[cellRef];
      const value = context.get(variableName);

      if (value !== undefined) {
        // Replace cell reference with actual value
        const regex = new RegExp(`\\b${cellRef}\\b`, 'g');
        const replacement =
          typeof value === 'string' ? `"${value}"` : String(value);
        result = result.replace(regex, replacement);
      }
    }

    return result;
  }

  /**
   * Replace sheet references with lookup table data
   * Format: 'SheetName'!A1:B10 or SheetName!A1:B10
   */
  private replaceSheetReferences(
    formula: string,
    lookupTables: Map<string, any[][]>,
  ): string {
    let result = formula;

    // Match patterns like 'ریل و خرده‌ریز'!B2:E15 or Kesheshi!B13
    const sheetRangePattern = /['"]?([^'"!]+)['"]?!([A-Z]+\d+(?::[A-Z]+\d+)?)/g;

    result = result.replace(sheetRangePattern, (match, sheetName, range) => {
      // Try to find the lookup table by sheet name
      const tableData = lookupTables.get(sheetName);

      if (tableData) {
        // For range references like B2:E15, return the table data as JSON
        return `__LOOKUP_TABLE__${sheetName}__`;
      } else {
        // For single cell references, we'll need to handle them differently
        this.logger.warn(
          `Sheet reference not found: ${sheetName} (will try to resolve later)`,
        );
        return match;
      }
    });

    return result;
  }

  /**
   * Replace Excel functions with JavaScript function calls
   */
  private replaceExcelFunctions(formula: string): string {
    let result = formula;

    // Excel functions to replace
    const functions = [
      'HLOOKUP',
      'VLOOKUP',
      'IF',
      'AND',
      'OR',
      'ROUNDUP',
      'MIN',
      'MAX',
      'ABS',
      'ROUND',
      'CEILING',
      'FLOOR',
    ];

    // Replace function names with service method calls
    for (const func of functions) {
      const regex = new RegExp(`\\b${func}\\s*\\(`, 'gi');
      result = result.replace(regex, `this.formulaFunctions.${func}(`);
    }

    return result;
  }

  /**
   * Evaluate the processed formula expression
   */
  private evaluateExpression(
    expression: string,
    context: Map<string, any>,
  ): any {
    try {
      // Replace lookup table placeholders with actual table data
      const lookupTablePattern = /__LOOKUP_TABLE__([^_]+)__/g;
      const lookupTableRefs: string[] = [];

      expression = expression.replace(lookupTablePattern, (match, tableName) => {
        const index = lookupTableRefs.length;
        lookupTableRefs.push(tableName);
        return `lookupTables[${index}]`;
      });

      // Create a safe evaluation context
      const evalContext = {
        formulaFunctions: this.formulaFunctions,
        lookupTables: lookupTableRefs.map((name) => context.get(`__table__${name}`)),
        Math: Math,
      };

      // Use Function constructor for safe evaluation
      const func = new Function(
        'context',
        `
        const { formulaFunctions, lookupTables, Math } = context;
        const this = { formulaFunctions };
        return ${expression};
      `,
      );

      return func(evalContext);
    } catch (error) {
      throw new Error(`Expression evaluation failed: ${error.message}`);
    }
  }

  /**
   * Extract cell references from a formula
   */
  extractCellReferences(formula: string): string[] {
    const cellPattern = /\b([A-Z]+\d+)\b/g;
    const matches = formula.match(cellPattern) || [];
    return Array.from(new Set(matches));
  }

  /**
   * Parse range notation (e.g., "B2:E15") into array indices
   */
  parseRange(range: string): { start: [number, number]; end: [number, number] } {
    const [startCell, endCell] = range.split(':');
    return {
      start: this.parseCellAddress(startCell),
      end: endCell ? this.parseCellAddress(endCell) : this.parseCellAddress(startCell),
    };
  }

  /**
   * Parse cell address (e.g., "B2") into [row, col] indices
   */
  private parseCellAddress(cell: string): [number, number] {
    const match = cell.match(/^([A-Z]+)(\d+)$/);
    if (!match) {
      throw new Error(`Invalid cell address: ${cell}`);
    }

    const col = this.columnToIndex(match[1]);
    const row = parseInt(match[2], 10) - 1; // Convert to 0-based
    return [row, col];
  }

  /**
   * Convert column letter to 0-based index (A=0, B=1, ..., Z=25, AA=26, etc.)
   */
  private columnToIndex(column: string): number {
    let index = 0;
    for (let i = 0; i < column.length; i++) {
      index = index * 26 + (column.charCodeAt(i) - 65 + 1);
    }
    return index - 1; // Convert to 0-based
  }
}

