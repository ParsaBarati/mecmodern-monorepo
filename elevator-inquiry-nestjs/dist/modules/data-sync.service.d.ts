import { Repository } from 'typeorm';
import { Category } from '../entities/category.entity';
import { CategoryRow } from '../entities/category-row.entity';
import { Motor } from '../entities/motor.entity';
import { Sheave } from '../entities/sheave.entity';
import { Rope } from '../entities/rope.entity';
import { Liner } from '../entities/liner.entity';
import { Switch } from '../entities/switch.entity';
import { Drive } from '../entities/drive.entity';
export declare class DataSyncService {
    private categoryRepository;
    private rowRepository;
    private motorRepository;
    private sheaveRepository;
    private ropeRepository;
    private linerRepository;
    private switchRepository;
    private driveRepository;
    constructor(categoryRepository: Repository<Category>, rowRepository: Repository<CategoryRow>, motorRepository: Repository<Motor>, sheaveRepository: Repository<Sheave>, ropeRepository: Repository<Rope>, linerRepository: Repository<Liner>, switchRepository: Repository<Switch>, driveRepository: Repository<Drive>);
    syncAllData(): Promise<void>;
    private syncMotors;
    private syncSheaves;
    private syncRopes;
    private syncLiners;
    private syncSwitches;
    private syncDrives;
}
