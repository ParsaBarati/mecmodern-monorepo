import { Response } from 'express';
import { DynamicCategoryService } from './dynamic-category.service';
import { Category } from '../../entities/category.entity';
import { CleanupCategoriesService } from '../cleanup-categories.service';
import { DataSyncService } from '../data-sync.service';
export declare class DynamicCategoryController {
    private readonly categoryService;
    private readonly cleanupService;
    private readonly dataSyncService;
    constructor(categoryService: DynamicCategoryService, cleanupService: CleanupCategoriesService, dataSyncService: DataSyncService);
    findAll(): Promise<Category[]>;
    findOne(id: string): Promise<Category>;
    create(categoryData: Partial<Category>): Promise<Category>;
    update(id: string, categoryData: Partial<Category>): Promise<Category>;
    delete(id: string): Promise<void>;
    findRows(id: string): Promise<import("../../entities/category-row.entity").CategoryRow[]>;
    createRow(id: string, rowData: Record<string, any>): Promise<import("../../entities/category-row.entity").CategoryRow>;
    exportExcel(id: string, res: Response): Promise<void>;
    importExcel(id: string, file: Express.Multer.File): Promise<{
        message: string;
    }>;
    cleanupDuplicates(): Promise<{
        message: string;
    }>;
    exportByName(name: string, res: Response): Promise<void>;
    importByName(name: string, file: Express.Multer.File): Promise<{
        error: string;
        message?: undefined;
    } | {
        message: string;
        error?: undefined;
    }>;
    syncData(): Promise<{
        message: string;
    }>;
    updateRow(categoryId: number, rowId: number, body: {
        data: Record<string, any>;
    }): Promise<import("../../entities/category-row.entity").CategoryRow>;
    deleteRow(categoryId: number, rowId: number): Promise<{
        message: string;
    }>;
    deleteAllRows(categoryId: number): Promise<{
        message: string;
    }>;
}
