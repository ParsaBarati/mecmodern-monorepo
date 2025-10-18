import { FormulaService } from './formula.service';
import { FormulaEvaluatorService } from './formula-evaluator.service';
import { CalculatePartsDto } from './dto/calculate-parts.dto';
export declare class PublicFormulaController {
    private readonly formulaService;
    private readonly formulaEvaluator;
    private readonly logger;
    constructor(formulaService: FormulaService, formulaEvaluator: FormulaEvaluatorService);
    calculateParts(inputs: CalculatePartsDto): Promise<any>;
    listFormulas(): Promise<any>;
}
