import { FormulaFunctionsService } from './formula-functions.service';
export declare class FormulaParserService {
    private readonly formulaFunctions;
    private readonly logger;
    constructor(formulaFunctions: FormulaFunctionsService);
    private readonly cellMapping;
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
