import { FormulaService } from './formula.service';
import { SeedFormulasService } from './seed-formulas.service';
import { Formula } from '../entities/formula.entity';
import { LookupTable } from '../entities/lookup-table.entity';
export declare class FormulaController {
    private readonly formulaService;
    private readonly seedFormulasService;
    constructor(formulaService: FormulaService, seedFormulasService: SeedFormulasService);
    getAllFormulas(): Promise<Formula[]>;
    getAvailableVariables(): Promise<{
        userInputs: Array<{
            name: string;
            label: string;
            type: string;
            description: string;
        }>;
        categories: Array<{
            id: number;
            name: string;
            fields: Array<{
                name: string;
                type: string;
            }>;
        }>;
        calculatedFields: Array<{
            name: string;
            label: string;
            description: string;
        }>;
    }>;
    getTargetSections(): Promise<{
        value: string;
        label: string;
        description: string;
    }[]>;
    getCalculationTypes(): Promise<{
        value: string;
        label: string;
        examples: string[];
    }[]>;
    getFormulasBySection(section: string): Promise<Formula[]>;
    getFormulaById(id: number): Promise<Formula | null>;
    createFormula(formulaData: Partial<Formula>): Promise<Formula>;
    updateFormula(id: number, formulaData: Partial<Formula>): Promise<Formula | null>;
    deleteFormula(id: number): Promise<void>;
    deleteAllFormulas(): Promise<{
        count: number;
    }>;
    getAllLookupTables(): Promise<LookupTable[]>;
    getLookupTableById(id: number): Promise<LookupTable | null>;
    createLookupTable(tableData: Partial<LookupTable>): Promise<LookupTable>;
    updateLookupTable(id: number, tableData: Partial<LookupTable>): Promise<LookupTable | null>;
    deleteLookupTable(id: number): Promise<void>;
    seedFormulas(): Promise<any>;
}
