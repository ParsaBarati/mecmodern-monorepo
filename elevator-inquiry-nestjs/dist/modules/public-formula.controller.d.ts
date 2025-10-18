import { FormulaService } from './formula.service';
export declare class PublicFormulaController {
    private readonly formulaService;
    constructor(formulaService: FormulaService);
    calculateParts(userInputs: any): Promise<any>;
    listFormulas(): Promise<any>;
}
