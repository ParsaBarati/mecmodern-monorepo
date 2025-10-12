import { Repository } from 'typeorm';
import { Motor } from '../entities/motor.entity';
import { Sheave } from '../entities/sheave.entity';
import { Rope } from '../entities/rope.entity';
import { Liner } from '../entities/liner.entity';
import { Switch } from '../entities/switch.entity';
import { Drive } from '../entities/drive.entity';
import { Inquiry } from '../entities/inquiry.entity';
export declare class PublicService {
    private motorRepository;
    private sheaveRepository;
    private ropeRepository;
    private linerRepository;
    private switchRepository;
    private driveRepository;
    private inquiryRepository;
    constructor(motorRepository: Repository<Motor>, sheaveRepository: Repository<Sheave>, ropeRepository: Repository<Rope>, linerRepository: Repository<Liner>, switchRepository: Repository<Switch>, driveRepository: Repository<Drive>, inquiryRepository: Repository<Inquiry>);
    getCatalog(): Promise<{
        motors: Motor[];
        sheaves: Sheave[];
        ropes: Rope[];
        liners: Liner[];
        switches: Switch[];
        drives: Drive[];
    }>;
    submitInquiry(inquiryData: any): Promise<Inquiry>;
}
