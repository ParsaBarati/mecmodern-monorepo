import { Repository } from 'typeorm';
import { Formula } from '../entities/formula.entity';
import { LookupTable } from '../entities/lookup-table.entity';
export declare class SeedFormulasService {
    private readonly formulaRepository;
    private readonly lookupTableRepository;
    constructor(formulaRepository: Repository<Formula>, lookupTableRepository: Repository<LookupTable>);
    seedFormulas(): Promise<void>;
    private seedLookupTables;
}
