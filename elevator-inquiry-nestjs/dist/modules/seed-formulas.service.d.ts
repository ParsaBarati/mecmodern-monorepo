import { Repository } from 'typeorm';
import { Formula } from '../entities/formula.entity';
export declare class SeedFormulasService {
    private readonly formulaRepository;
    constructor(formulaRepository: Repository<Formula>);
    seedFormulas(): Promise<void>;
}
