import { FormulaFunctionsService } from './formula-functions.service';
export declare class FormulaParserService {
    private readonly formulaFunctions;
    private readonly logger;
    constructor(formulaFunctions: FormulaFunctionsService);
    private readonly cellMapping;
    evaluateFormulaWithMappings(formula: string, variableMappings: Record<string, {
        source: 'userInput' | 'category' | 'calculated';
        sourceId?: number;
        sourceField?: string;
    }>, userInputs: Record<string, any>, categoryData: Record<number, Array<Record<string, any>>>, calculatedValues: Record<string, any>, lookupTablesData: Record<string, any>): Promise<any>;
    private replaceCustomFunctions;
    private replaceVariables;
    private evaluateSimpleExpression;
    parseAndEvaluate(formula: string, context: Map<string, any>, lookupTables: Map<string, any[][]>): any;
    private replaceCellReferences;
    private replaceSheetReferences;
    private replaceExcelFunctions;
    private evaluateExpression;
    extractCellReferences(formula: string): string[];
    parseRange(range: string): {
        start: [number, number];
        end: [number, number];
    };
    private parseCellAddress;
    private columnToIndex;
}
