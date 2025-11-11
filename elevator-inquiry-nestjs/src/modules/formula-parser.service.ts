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
   * Evaluate a formula with variable mappings
   * This is the new method for evaluating formulas created through the admin panel
   * @param formula - Formula string (e.g., "(floors - 1) * floorHeight + 6")
   * @param variableMappings - Mapping of variables to their sources
   * @param userInputs - User input values
   * @param categoryData - Data from categories
   * @param calculatedValues - Pre-calculated values
   * @param lookupTables - Available lookup tables (for lookup functions)
   */
  async evaluateFormulaWithMappings(
    formula: string,
    variableMappings: Record<string, {
      source: 'userInput' | 'category' | 'calculated';
      sourceId?: number;
      sourceField?: string;
    }>,
    userInputs: Record<string, any>,
    categoryData: Record<number, Array<Record<string, any>>>,
    calculatedValues: Record<string, any>,
    lookupTablesData: Record<string, any>,
  ): Promise<any> {
    try {
      this.logger.debug(`Evaluating formula: ${formula}`);
      this.logger.debug(`Variable mappings: ${JSON.stringify(variableMappings)}`);

      // Build context with all variable values
      const context: Record<string, any> = {};

      for (const [varName, mapping] of Object.entries(variableMappings)) {
        let value: any;

        switch (mapping.source) {
          case 'userInput':
            // Try to find English equivalent for Persian variable names
            const englishMappings: Record<string, string> = {
              'نوع درب': 'doorType',
              'درب طبقه اتومات': 'doorType',
              'تعداد توقف': 'stops',
              'تعداد طبقات': 'floors',
              'ظرفیت': 'capacity',
              'سرعت': 'speed',
              'نوع کاربری ساختمان': 'buildingType',
            };
            const englishVarName = englishMappings[varName] || varName;
            value = userInputs[englishVarName] !== undefined ? userInputs[englishVarName] : userInputs[varName];
            break;
          case 'category':
            // Get value from category data
            if (mapping.sourceId && mapping.sourceField) {
              const catRows = categoryData[mapping.sourceId];
              if (catRows && catRows.length > 0) {
                // For now, get from first matching row
                // In future, might need more complex logic
                value = catRows[0][mapping.sourceField];
              }
            }
            break;
          case 'calculated':
            // Use sourceField (English name) if available, otherwise use varName
            const calculatedKey = mapping.sourceField || varName;
            value = calculatedValues[calculatedKey];
            if (value === undefined && varName !== calculatedKey) {
              // Fallback: try varName if sourceField didn't work
              value = calculatedValues[varName];
            }
            break;
        }

        context[varName] = value;
        this.logger.debug(`Variable ${varName} = ${value} (from ${mapping.source})`);
      }

      // Replace custom function names with formulaFunctions calls
      let processedFormula = this.replaceCustomFunctions(formula);

      // Replace variable names with their values
      processedFormula = this.replaceVariables(processedFormula, context);

      this.logger.debug(`Processed formula: ${processedFormula}`);

      // Evaluate the formula
      const result = this.evaluateSimpleExpression(processedFormula, context, lookupTablesData);

      this.logger.debug(`Formula result: ${result}`);
      return result;
    } catch (error) {
      this.logger.error(`Formula evaluation error: ${error.message}`);
      throw new Error(`Failed to evaluate formula "${formula}": ${error.message}`);
    }
  }

  /**
   * Replace custom functions (if, lookup, etc.) with JavaScript equivalents
   */
  private replaceCustomFunctions(formula: string): string {
    let result = formula;

    // Replace custom functions with formulaFunctions calls
    const functions = [
      'if',
      'and',
      'or',
      'lookup',
      'contains',
      'concat',
      'replace',
      'roundup',
      'round',
      'floor',
      'ceil',
      'sum',
      'max',
      'min',
      'abs',
    ];

    for (const func of functions) {
      const regex = new RegExp(`\\b${func}\\s*\\(`, 'gi');
      result = result.replace(regex, `formulaFunctions.${func}(`);
    }

    return result;
  }

  /**
   * Replace variable names with their values in the formula
   */
  private replaceVariables(formula: string, context: Record<string, any>): string {
    let result = formula;

    // Sort variable names by length (longest first) to avoid partial replacements
    const sortedVars = Object.keys(context).sort((a, b) => b.length - a.length);

    for (const varName of sortedVars) {
      const value = context[varName];
      if (value !== undefined) {
        const regex = new RegExp(`\\b${varName}\\b`, 'g');
        const replacement = typeof value === 'string' ? `"${value}"` : String(value);
        result = result.replace(regex, replacement);
      }
    }

    return result;
  }

  /**
   * Evaluate a simple expression (after variable replacement)
   */
  private evaluateSimpleExpression(
    expression: string,
    context: Record<string, any>,
    lookupTables: Record<string, any>,
  ): any {
    try {
      // Replace lookup table string references with actual tables
      // e.g., formulaFunctions.lookup(buildingType, 'buildingTypeHeights')
      // becomes: formulaFunctions.LOOKUP(buildingType, lookupTables['buildingTypeHeights'])
      expression = expression.replace(
        /formulaFunctions\.(lookup|LOOKUP)\s*\(\s*([^,]+),\s*['"]([^'"]+)['"]\s*\)/gi,
        (match, funcName, key, tableName) => {
          return `formulaFunctions.LOOKUP(${key}, lookupTables['${tableName}'])`;
        }
      );

      const evalContext = {
        formulaFunctions: this.formulaFunctions,
        lookupTables: lookupTables,
        Math: Math,
        ...context,
      };

      const func = new Function(
        'context',
        `
        const { formulaFunctions, lookupTables, Math } = context;
        return ${expression};
      `,
      );

      return func(evalContext);
    } catch (error) {
      throw new Error(`Expression evaluation failed: ${error.message}`);
    }
  }

  /**
   * Parse and evaluate an Excel formula (OLD METHOD - for backward compatibility with Excel import)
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
      'LOOKUP',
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

      // Replace this.formulaFunctions with just formulaFunctions
      expression = expression.replace(/this\.formulaFunctions\./g, 'formulaFunctions.');

      // Replace 'buildingTypeHeights' string with lookup table access
      // e.g., formulaFunctions.LOOKUP(buildingType, 'buildingTypeHeights')
      // becomes: formulaFunctions.LOOKUP(buildingType, lookupTables_buildingTypeHeights)
      const lookupTableStringPattern = /['"]([^'"]+)['"]/g;
      let match;
      const lookupTableNames: Set<string> = new Set();
      
      while ((match = lookupTableStringPattern.exec(expression)) !== null) {
        const tableName = match[1];
        if (context.has(`__table__${tableName}`)) {
          lookupTableNames.add(tableName);
        }
      }

      // Replace string table names with variables
      lookupTableNames.forEach(tableName => {
        const safeVarName = `lookupTables_${tableName}`;
        expression = expression.replace(new RegExp(`['"]${tableName}['"]`, 'g'), safeVarName);
      });

      // Create a safe evaluation context
      const evalContext = {
        formulaFunctions: this.formulaFunctions,
        lookupTables: lookupTableRefs.map((name) => context.get(`__table__${name}`)),
        Math: Math,
      };

      // Add all context variables
      context.forEach((value, key) => {
        if (!key.startsWith('__table__')) {
          evalContext[key] = value;
        }
      });

      // Add lookup tables with safe variable names
      lookupTableNames.forEach(tableName => {
        evalContext[`lookupTables_${tableName}`] = context.get(`__table__${tableName}`);
      });

      // Use Function constructor for safe evaluation
      // Don't destructure context directly to avoid issues with non-ASCII variable names
      const func = new Function(
        'context',
        `
        with (context) {
          return ${expression};
        }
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

