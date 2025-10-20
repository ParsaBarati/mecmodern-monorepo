import { DynamicCategoryService } from './dynamic-category/dynamic-category.service';
export declare class PublicCategoryController {
    private readonly categoryService;
    constructor(categoryService: DynamicCategoryService);
    getAllCategories(): Promise<import("../entities/category.entity").Category[]>;
    getCategoryBySection(section: string): Promise<import("../entities/category.entity").Category | null>;
    getCategoryRowsBySection(section: string): Promise<import("../entities/category-row.entity").CategoryRow[] | {
        error: string;
    }>;
    getCategoryById(id: string): Promise<import("../entities/category.entity").Category>;
    getCategoryByName(name: string): Promise<import("../entities/category.entity").Category | null>;
    getCategoryRows(id: string): Promise<import("../entities/category-row.entity").CategoryRow[]>;
    getCategoryRowsByName(name: string): Promise<import("../entities/category-row.entity").CategoryRow[] | {
        error: string;
    }>;
}
