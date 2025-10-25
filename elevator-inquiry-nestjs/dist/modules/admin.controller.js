"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AdminController = void 0;
const common_1 = require("@nestjs/common");
const platform_express_1 = require("@nestjs/platform-express");
const admin_service_1 = require("./admin.service");
const jwt_auth_guard_1 = require("./jwt-auth.guard");
const dynamic_category_service_1 = require("./dynamic-category/dynamic-category.service");
let AdminController = class AdminController {
    adminService;
    categoryService;
    constructor(adminService, categoryService) {
        this.adminService = adminService;
        this.categoryService = categoryService;
    }
    async getDashboardStats() {
        return this.adminService.getDashboardStats();
    }
    async getAllInquiries() {
        const inquiries = await this.adminService.findAllInquiries();
        return {
            success: true,
            data: { inquiries, pagination: {} }
        };
    }
    async getInquiry(id) {
        return this.adminService.findInquiryById(id);
    }
    async updateInquiry(id, inquiryData) {
        return this.adminService.updateInquiry(id, inquiryData);
    }
    async deleteInquiry(id) {
        await this.adminService.deleteInquiry(id);
        return { message: 'Inquiry deleted successfully' };
    }
    async getAllUsers() {
        const users = await this.adminService.findAllUsers();
        return {
            success: true,
            data: users
        };
    }
    async getUser(id) {
        const user = await this.adminService.findUserById(id);
        return {
            success: true,
            data: user
        };
    }
    async createUser(userData) {
        const user = await this.adminService.createUser(userData);
        return {
            success: true,
            data: user,
            message: 'User created successfully'
        };
    }
    async updateUser(id, userData) {
        const user = await this.adminService.updateUser(id, userData);
        return {
            success: true,
            data: user,
            message: 'User updated successfully'
        };
    }
    async toggleUserStatus(id) {
        const user = await this.adminService.toggleUserStatus(id);
        return {
            success: true,
            data: user,
            message: 'User status updated successfully'
        };
    }
    async getAllCategories() {
        return this.categoryService.findAllCategories();
    }
    async createCategory(categoryData) {
        return this.categoryService.createCategory(categoryData);
    }
    async getCategory(id) {
        return this.categoryService.findCategoryById(id);
    }
    async updateCategory(id, categoryData) {
        return this.categoryService.updateCategory(id, categoryData);
    }
    async deleteCategory(id) {
        await this.categoryService.deleteCategory(id);
        return { message: 'Category deleted successfully' };
    }
    async getCategoryRows(id) {
        return this.categoryService.findRowsByCategory(id);
    }
    async createCategoryRow(id, rowData) {
        return this.categoryService.createRow(id, rowData);
    }
    async exportCategoryExcel(id, res) {
        const workbook = await this.categoryService.exportToExcel(id);
        res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
        res.setHeader('Content-Disposition', `attachment; filename="category-${id}.xlsx"`);
        await workbook.xlsx.write(res);
        res.end();
    }
    async importCategoryExcel(id, file) {
        const importedCount = await this.categoryService.importFromExcel(id, file.buffer);
        return { message: `Successfully imported ${importedCount} rows` };
    }
};
exports.AdminController = AdminController;
__decorate([
    (0, common_1.Get)('dashboard'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], AdminController.prototype, "getDashboardStats", null);
__decorate([
    (0, common_1.Get)('inquiries'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], AdminController.prototype, "getAllInquiries", null);
__decorate([
    (0, common_1.Get)('inquiries/:id'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number]),
    __metadata("design:returntype", Promise)
], AdminController.prototype, "getInquiry", null);
__decorate([
    (0, common_1.Put)('inquiries/:id'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number, Object]),
    __metadata("design:returntype", Promise)
], AdminController.prototype, "updateInquiry", null);
__decorate([
    (0, common_1.Delete)('inquiries/:id'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number]),
    __metadata("design:returntype", Promise)
], AdminController.prototype, "deleteInquiry", null);
__decorate([
    (0, common_1.Get)('users'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], AdminController.prototype, "getAllUsers", null);
__decorate([
    (0, common_1.Get)('users/:id'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number]),
    __metadata("design:returntype", Promise)
], AdminController.prototype, "getUser", null);
__decorate([
    (0, common_1.Post)('users'),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], AdminController.prototype, "createUser", null);
__decorate([
    (0, common_1.Put)('users/:id'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number, Object]),
    __metadata("design:returntype", Promise)
], AdminController.prototype, "updateUser", null);
__decorate([
    (0, common_1.Put)('users/:id/toggle-status'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number]),
    __metadata("design:returntype", Promise)
], AdminController.prototype, "toggleUserStatus", null);
__decorate([
    (0, common_1.Get)('categories'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], AdminController.prototype, "getAllCategories", null);
__decorate([
    (0, common_1.Post)('categories'),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], AdminController.prototype, "createCategory", null);
__decorate([
    (0, common_1.Get)('categories/:id'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number]),
    __metadata("design:returntype", Promise)
], AdminController.prototype, "getCategory", null);
__decorate([
    (0, common_1.Put)('categories/:id'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number, Object]),
    __metadata("design:returntype", Promise)
], AdminController.prototype, "updateCategory", null);
__decorate([
    (0, common_1.Delete)('categories/:id'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number]),
    __metadata("design:returntype", Promise)
], AdminController.prototype, "deleteCategory", null);
__decorate([
    (0, common_1.Get)('categories/:id/rows'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number]),
    __metadata("design:returntype", Promise)
], AdminController.prototype, "getCategoryRows", null);
__decorate([
    (0, common_1.Post)('categories/:id/rows'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number, Object]),
    __metadata("design:returntype", Promise)
], AdminController.prototype, "createCategoryRow", null);
__decorate([
    (0, common_1.Get)('categories/:id/export'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Res)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number, Object]),
    __metadata("design:returntype", Promise)
], AdminController.prototype, "exportCategoryExcel", null);
__decorate([
    (0, common_1.Post)('categories/:id/import'),
    (0, common_1.UseInterceptors)((0, platform_express_1.FileInterceptor)('file')),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.UploadedFile)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number, Object]),
    __metadata("design:returntype", Promise)
], AdminController.prototype, "importCategoryExcel", null);
exports.AdminController = AdminController = __decorate([
    (0, common_1.Controller)('api/admin'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    __metadata("design:paramtypes", [admin_service_1.AdminService,
        dynamic_category_service_1.DynamicCategoryService])
], AdminController);
//# sourceMappingURL=admin.controller.js.map