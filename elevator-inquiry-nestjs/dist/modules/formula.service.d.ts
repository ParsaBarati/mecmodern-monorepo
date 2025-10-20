import { Repository } from 'typeorm';
import { Formula } from '../entities/formula.entity';
import { LookupTable } from '../entities/lookup-table.entity';
import { Category } from '../entities/category.entity';
import { CategoryRow } from '../entities/category-row.entity';
export declare class FormulaService {
    private readonly formulaRepository;
    private readonly lookupTableRepository;
    private readonly categoryRepository;
    private readonly categoryRowRepository;
    constructor(formulaRepository: Repository<Formula>, lookupTableRepository: Repository<LookupTable>, categoryRepository: Repository<Category>, categoryRowRepository: Repository<CategoryRow>);
    findAllFormulas(): Promise<Formula[]>;
    findFormulaById(id: number): Promise<Formula | null>;
    findFormulasBySection(targetSection: string): Promise<Formula[]>;
    createFormula(formulaData: Partial<Formula>): Promise<Formula>;
    updateFormula(id: number, formulaData: Partial<Formula>): Promise<Formula | null>;
    deleteFormula(id: number): Promise<void>;
    deleteAllFormulas(): Promise<{
        count: number;
    }>;
    findAllLookupTables(): Promise<LookupTable[]>;
    findLookupTableById(id: number): Promise<LookupTable | null>;
    findLookupTableByName(name: string): Promise<LookupTable | null>;
    createLookupTable(tableData: Partial<LookupTable>): Promise<LookupTable>;
    updateLookupTable(id: number, tableData: Partial<LookupTable>): Promise<LookupTable | null>;
    deleteLookupTable(id: number): Promise<void>;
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
    getTargetSections(): Array<{
        value: string;
        label: string;
        description: string;
    }>;
    getCalculationTypes(): Array<{
        value: string;
        label: string;
        examples: string[];
    }>;
}
