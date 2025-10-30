import { Injectable, Logger } from '@nestjs/common';

@Injectable()
export class FormulaFunctionsService {
  private readonly logger = new Logger(FormulaFunctionsService.name);

  /**
   * LOOKUP - Simple key-value lookup in an object
   * @param key - Key to search for
   * @param lookupObject - Object with key-value pairs
   */
  LOOKUP(key: string, lookupObject: Record<string, any>): any {
    try {
      if (typeof lookupObject !== 'object' || lookupObject === null) {
        throw new Error('Invalid lookup object for LOOKUP');
      }

      if (!(key in lookupObject)) {
        throw new Error(`Key "${key}" not found in LOOKUP table`);
      }

      return lookupObject[key];
    } catch (error) {
      this.logger.error(`LOOKUP error: ${error.message}`);
      throw error;
    }
  }

  /**
   * HLOOKUP - Horizontal lookup in a table
   * @param lookupValue - Value to search for in first row
   * @param tableArray - 2D array to search in
   * @param rowIndex - Row number to return value from (1-based)
   * @param rangeLookup - TRUE for approximate match, FALSE for exact match (default: FALSE)
   */
  HLOOKUP(
    lookupValue: any,
    tableArray: any[][],
    rowIndex: number,
    rangeLookup: boolean = false,
  ): any {
    try {
      if (!Array.isArray(tableArray) || tableArray.length === 0) {
        throw new Error('Invalid table array for HLOOKUP');
      }

      if (rowIndex < 1 || rowIndex > tableArray.length) {
        throw new Error(
          `Row index ${rowIndex} out of range for HLOOKUP (table has ${tableArray.length} rows)`,
        );
      }

      const firstRow = tableArray[0];
      let columnIndex = -1;

      if (rangeLookup) {
        // Approximate match: find largest value <= lookup value
        for (let i = firstRow.length - 1; i >= 0; i--) {
          if (firstRow[i] <= lookupValue) {
            columnIndex = i;
            break;
          }
        }
      } else {
        // Exact match
        columnIndex = firstRow.findIndex((cell) => cell === lookupValue);
      }

      if (columnIndex === -1) {
        throw new Error(`Value "${lookupValue}" not found in HLOOKUP`);
      }

      const resultRow = tableArray[rowIndex - 1];
      return resultRow[columnIndex];
    } catch (error) {
      this.logger.error(`HLOOKUP error: ${error.message}`);
      throw error;
    }
  }

  /**
   * VLOOKUP - Vertical lookup in a table
   * @param lookupValue - Value to search for in first column
   * @param tableArray - 2D array to search in
   * @param colIndex - Column number to return value from (1-based)
   * @param rangeLookup - TRUE for approximate match, FALSE for exact match (default: FALSE)
   */
  VLOOKUP(
    lookupValue: any,
    tableArray: any[][],
    colIndex: number,
    rangeLookup: boolean = false,
  ): any {
    try {
      if (!Array.isArray(tableArray) || tableArray.length === 0) {
        throw new Error('Invalid table array for VLOOKUP');
      }

      const maxCols = Math.max(...tableArray.map((row) => row.length));
      if (colIndex < 1 || colIndex > maxCols) {
        throw new Error(
          `Column index ${colIndex} out of range for VLOOKUP (table has ${maxCols} columns)`,
        );
      }

      let rowIndex = -1;

      if (rangeLookup) {
        // Approximate match: find largest value <= lookup value
        for (let i = tableArray.length - 1; i >= 0; i--) {
          if (tableArray[i][0] <= lookupValue) {
            rowIndex = i;
            break;
          }
        }
      } else {
        // Exact match
        rowIndex = tableArray.findIndex((row) => row[0] === lookupValue);
      }

      if (rowIndex === -1) {
        throw new Error(`Value "${lookupValue}" not found in VLOOKUP`);
      }

      return tableArray[rowIndex][colIndex - 1];
    } catch (error) {
      this.logger.error(`VLOOKUP error: ${error.message}`);
      throw error;
    }
  }

  /**
   * IF - Conditional logic
   * @param condition - Boolean condition
   * @param valueIfTrue - Value to return if condition is true
   * @param valueIfFalse - Value to return if condition is false
   */
  IF(condition: boolean, valueIfTrue: any, valueIfFalse: any): any {
    return condition ? valueIfTrue : valueIfFalse;
  }

  /**
   * AND - Logical AND
   * @param conditions - Array of boolean conditions
   */
  AND(...conditions: boolean[]): boolean {
    return conditions.every((c) => c);
  }

  /**
   * OR - Logical OR
   * @param conditions - Array of boolean conditions
   */
  OR(...conditions: boolean[]): boolean {
    return conditions.some((c) => c);
  }

  /**
   * ROUNDUP - Round a number up
   * @param number - Number to round
   * @param numDigits - Number of decimal places (optional, defaults to 0 for integer rounding)
   */
  ROUNDUP(number: number, numDigits?: number): number {
    // If numDigits is not provided, round to integer (0 decimal places)
    if (numDigits === undefined || numDigits === null) {
      return Math.ceil(number);
    }
    
    // Handle precision like 0.1, 0.01, etc. (convert to decimal places)
    // If numDigits < 1, it's a precision value (0.1 = 1 decimal place, 0.01 = 2 decimal places)
    let decimalPlaces: number;
    if (numDigits < 1 && numDigits > 0) {
      // It's a precision value (0.1, 0.01, etc.)
      decimalPlaces = Math.abs(Math.log10(numDigits));
    } else {
      // It's a number of decimal places (1, 2, etc.)
      decimalPlaces = Math.abs(numDigits);
    }
    
    const multiplier = Math.pow(10, decimalPlaces);
    return Math.ceil(number * multiplier) / multiplier;
  }

  /**
   * MIN - Return minimum of two values
   */
  MIN(a: number, b: number): number {
    return Math.min(a, b);
  }

  /**
   * MAX - Return maximum of two values
   */
  MAX(a: number, b: number): number {
    return Math.max(a, b);
  }

  /**
   * ABS - Absolute value
   */
  ABS(number: number): number {
    return Math.abs(number);
  }

  /**
   * ROUND - Round to specified decimal places
   */
  ROUND(number: number, numDigits: number): number {
    const multiplier = Math.pow(10, numDigits);
    return Math.round(number * multiplier) / multiplier;
  }

  /**
   * CEILING - Round up to nearest multiple
   */
  CEILING(number: number, significance: number): number {
    return Math.ceil(number / significance) * significance;
  }

  /**
   * FLOOR - Round down to nearest multiple
   */
  FLOOR(number: number, significance: number): number {
    return Math.floor(number / significance) * significance;
  }
}

