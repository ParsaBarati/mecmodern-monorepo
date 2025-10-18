export declare class FormulaFunctionsService {
    private readonly logger;
    HLOOKUP(lookupValue: any, tableArray: any[][], rowIndex: number, rangeLookup?: boolean): any;
    VLOOKUP(lookupValue: any, tableArray: any[][], colIndex: number, rangeLookup?: boolean): any;
    IF(condition: boolean, valueIfTrue: any, valueIfFalse: any): any;
    AND(...conditions: boolean[]): boolean;
    OR(...conditions: boolean[]): boolean;
    ROUNDUP(number: number, numDigits: number): number;
    MIN(a: number, b: number): number;
    MAX(a: number, b: number): number;
    ABS(number: number): number;
    ROUND(number: number, numDigits: number): number;
    CEILING(number: number, significance: number): number;
    FLOOR(number: number, significance: number): number;
}
