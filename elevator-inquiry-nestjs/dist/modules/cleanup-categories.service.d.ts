import { Repository } from 'typeorm';
import { Category } from '../entities/category.entity';
export declare class CleanupCategoriesService {
    private categoryRepository;
    constructor(categoryRepository: Repository<Category>);
    cleanupDuplicates(): Promise<void>;
}
