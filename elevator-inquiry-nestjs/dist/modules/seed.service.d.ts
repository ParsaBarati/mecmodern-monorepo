import { Repository } from 'typeorm';
import { Motor } from '../entities/motor.entity';
import { Sheave } from '../entities/sheave.entity';
import { Rope } from '../entities/rope.entity';
import { Liner } from '../entities/liner.entity';
import { Switch } from '../entities/switch.entity';
import { Drive } from '../entities/drive.entity';
export declare class SeedService {
    private motorRepository;
    private sheaveRepository;
    private ropeRepository;
    private linerRepository;
    private switchRepository;
    private driveRepository;
    constructor(motorRepository: Repository<Motor>, sheaveRepository: Repository<Sheave>, ropeRepository: Repository<Rope>, linerRepository: Repository<Liner>, switchRepository: Repository<Switch>, driveRepository: Repository<Drive>);
    seedDatabase(): Promise<void>;
}
