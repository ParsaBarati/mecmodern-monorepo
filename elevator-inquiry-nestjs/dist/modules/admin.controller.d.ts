import { Response } from 'express';
import { AdminService } from './admin.service';
import { Inquiry } from '../entities/inquiry.entity';
import { Category } from '../entities/category.entity';
import { DynamicCategoryService } from './dynamic-category/dynamic-category.service';
export declare class AdminController {
    private adminService;
    private categoryService;
    constructor(adminService: AdminService, categoryService: DynamicCategoryService);
    getDashboardStats(): Promise<{
        success: boolean;
        data: {
            totalInquiries: number;
            pendingInquiries: number;
            totalUsers: number;
            recentInquiries: Inquiry[];
            monthlyInquiries: {
                name: string;
                inquiries: number;
            }[];
        };
    }>;
    getAllInquiries(): Promise<{
        success: boolean;
        data: {
            inquiries: Inquiry[];
            pagination: {};
        };
    }>;
    getInquiry(id: number): Promise<Inquiry | null>;
    updateInquiry(id: number, inquiryData: Partial<Inquiry>): Promise<Inquiry | null>;
    deleteInquiry(id: number): Promise<{
        message: string;
    }>;
    getAllUsers(): Promise<{
        success: boolean;
        data: import("../entities/user.entity").User[];
    }>;
    getUser(id: number): Promise<{
        success: boolean;
        data: import("../entities/user.entity").User | null;
    }>;
    createUser(userData: any): Promise<{
        success: boolean;
        data: import("../entities/user.entity").User;
        message: string;
    }>;
    updateUser(id: number, userData: any): Promise<{
        success: boolean;
        data: import("../entities/user.entity").User | null;
        message: string;
    }>;
    toggleUserStatus(id: number): Promise<{
        success: boolean;
        data: import("../entities/user.entity").User | null;
        message: string;
    }>;
    getAllCategories(): Promise<Category[]>;
    createCategory(categoryData: Partial<Category>): Promise<Category>;
    getCategory(id: number): Promise<Category>;
    updateCategory(id: number, categoryData: Partial<Category>): Promise<Category>;
    deleteCategory(id: number): Promise<{
        message: string;
    }>;
    getCategoryRows(id: number): Promise<import("../entities/category-row.entity").CategoryRow[]>;
    createCategoryRow(id: number, rowData: Record<string, any>): Promise<import("../entities/category-row.entity").CategoryRow>;
    exportCategoryExcel(id: number, res: Response): Promise<void>;
    importCategoryExcel(id: number, file: Express.Multer.File): Promise<{
        message: string;
    }>;
}
