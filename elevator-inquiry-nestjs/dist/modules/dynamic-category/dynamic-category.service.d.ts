import { Repository } from 'typeorm';
import { Category } from '../../entities/category.entity';
import { CategoryRow } from '../../entities/category-row.entity';
import * as ExcelJS from 'exceljs';
export declare class DynamicCategoryService {
    private categoryRepository;
    private rowRepository;
    constructor(categoryRepository: Repository<Category>, rowRepository: Repository<CategoryRow>);
    findAllCategories(): Promise<Category[]>;
    findCategoryById(id: number): Promise<Category>;
    findCategoryByName(name: string): Promise<Category | null>;
    findCategoryByDisplaySection(section: string): Promise<Category | null>;
    createCategory(categoryData: Partial<Category>): Promise<Category>;
    updateCategory(id: number, categoryData: Partial<Category>): Promise<Category>;
    deleteCategory(id: number): Promise<void>;
    findRowsByCategory(categoryId: number): Promise<CategoryRow[]>;
    createRow(categoryId: number, rowData: Record<string, any>): Promise<CategoryRow>;
    exportToExcel(categoryId: number): Promise<ExcelJS.Workbook>;
    importFromExcel(categoryId: number, fileBuffer: Buffer, replaceAll?: boolean): Promise<number>;
    clearCategoryRows(categoryId: number): Promise<void>;
    updateRow(rowId: number, rowData: Record<string, any>): Promise<CategoryRow>;
    deleteRow(rowId: number): Promise<void>;
    deleteAllRowsByCategory(categoryId: number): Promise<void>;
}
