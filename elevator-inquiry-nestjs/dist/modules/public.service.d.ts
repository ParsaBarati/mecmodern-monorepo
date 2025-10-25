import { Repository } from 'typeorm';
import { Inquiry } from '../entities/inquiry.entity';
import { Category } from '../entities/category.entity';
import { CategoryRow } from '../entities/category-row.entity';
export declare class PublicService {
    private inquiryRepository;
    private categoryRepository;
    private categoryRowRepository;
    constructor(inquiryRepository: Repository<Inquiry>, categoryRepository: Repository<Category>, categoryRowRepository: Repository<CategoryRow>);
    getCatalog(): Promise<{
        motors: any[];
        sheaves: never[];
        ropes: never[];
        liners: never[];
        switches: never[];
        drives: never[];
    }>;
    submitInquiry(inquiryData: any): Promise<Inquiry>;
}
