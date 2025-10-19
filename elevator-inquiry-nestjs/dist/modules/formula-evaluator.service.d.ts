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
    heights?: Array<{
        floor: number;
        height: number;
    }>;
}
export declare class FormulaEvaluatorService {
    private readonly formulaRepository;
    private readonly lookupTableRepository;
    private readonly formulaParser;
    private readonly logger;
    constructor(formulaRepository: Repository<Formula>, lookupTableRepository: Repository<LookupTable>, formulaParser: FormulaParserService);
    evaluateAll(inputs: CalculatePartsInput): Promise<CalculationResult>;
    private evaluateFormula;
    resolveDependencies(formulas: Formula[]): Formula[];
    private calculateTotals;
}
