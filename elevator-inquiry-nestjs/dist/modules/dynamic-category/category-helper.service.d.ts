import { Repository } from 'typeorm';
import { Category } from '../../entities/category.entity';
export declare class CategoryHelperService {
    private categoryRepository;
    constructor(categoryRepository: Repository<Category>);
    getCategoryByName(name: string): Promise<Category | null>;
    getCategoryIdByName(name: string): Promise<number | null>;
}
