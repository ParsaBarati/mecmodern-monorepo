import { FormulaService } from './formula.service';
import { SeedFormulasService } from './seed-formulas.service';
import { Formula } from '../entities/formula.entity';
import { LookupTable } from '../entities/lookup-table.entity';
export declare class FormulaController {
    private readonly formulaService;
    private readonly seedFormulasService;
    constructor(formulaService: FormulaService, seedFormulasService: SeedFormulasService);
    getAllFormulas(): Promise<Formula[]>;
    getFormulaById(id: number): Promise<Formula | null>;
    getFormulasByCategory(category: string): Promise<Formula[]>;
    createFormula(formulaData: Partial<Formula>): Promise<Formula>;
    updateFormula(id: number, formulaData: Partial<Formula>): Promise<Formula | null>;
    deleteFormula(id: number): Promise<void>;
    getAllLookupTables(): Promise<LookupTable[]>;
    getLookupTableById(id: number): Promise<LookupTable | null>;
    createLookupTable(tableData: Partial<LookupTable>): Promise<LookupTable>;
    updateLookupTable(id: number, tableData: Partial<LookupTable>): Promise<LookupTable | null>;
    deleteLookupTable(id: number): Promise<void>;
    calculateParts(userInputs: any): Promise<any>;
    seedFormulas(): Promise<any>;
}
