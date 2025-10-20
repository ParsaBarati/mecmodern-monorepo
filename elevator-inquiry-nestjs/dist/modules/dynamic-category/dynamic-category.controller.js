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
exports.DynamicCategoryController = void 0;
const common_1 = require("@nestjs/common");
const platform_express_1 = require("@nestjs/platform-express");
const dynamic_category_service_1 = require("./dynamic-category.service");
const cleanup_categories_service_1 = require("../cleanup-categories.service");
const data_sync_service_1 = require("../data-sync.service");
let DynamicCategoryController = class DynamicCategoryController {
    categoryService;
    cleanupService;
    dataSyncService;
    constructor(categoryService, cleanupService, dataSyncService) {
        this.categoryService = categoryService;
        this.cleanupService = cleanupService;
        this.dataSyncService = dataSyncService;
    }
    async findAll() {
        return this.categoryService.findAllCategories();
    }
    async findOne(id) {
        return this.categoryService.findCategoryById(parseInt(id));
    }
    async create(categoryData) {
        return this.categoryService.createCategory(categoryData);
    }
    async update(id, categoryData) {
        return this.categoryService.updateCategory(parseInt(id), categoryData);
    }
    async delete(id) {
        return this.categoryService.deleteCategory(parseInt(id));
    }
    async findRows(id) {
        return this.categoryService.findRowsByCategory(parseInt(id));
    }
    async createRow(id, rowData) {
        return this.categoryService.createRow(parseInt(id), rowData);
    }
    async exportExcel(id, res) {
        const workbook = await this.categoryService.exportToExcel(parseInt(id));
        res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
        res.setHeader('Content-Disposition', `attachment; filename="category-${id}.xlsx"`);
        await workbook.xlsx.write(res);
        res.end();
    }
    async importExcel(id, file) {
        const importedCount = await this.categoryService.importFromExcel(parseInt(id), file.buffer);
        return { message: `Successfully imported ${importedCount} rows` };
    }
    async cleanupDuplicates() {
        await this.cleanupService.cleanupDuplicates();
        return { message: 'Duplicate categories removed successfully' };
    }
    async exportByName(name, res) {
        const category = await this.categoryService.findCategoryByName(name);
        if (!category) {
            res.status(404).json({ message: 'Category not found' });
            return;
        }
        const workbook = await this.categoryService.exportToExcel(category.id);
        const filename = `category-${category.id}-${new Date().toISOString().split('T')[0]}.xlsx`;
        res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
        res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
        await workbook.xlsx.write(res);
        res.end();
    }
    async importByName(name, file) {
        const category = await this.categoryService.findCategoryByName(name);
        if (!category) {
            return { error: 'Category not found' };
        }
        const importedCount = await this.categoryService.importFromExcel(category.id, file.buffer);
        return { message: `Successfully imported ${importedCount} rows` };
    }
    async syncData() {
        await this.dataSyncService.syncAllData();
        return { message: 'Data synchronized successfully' };
    }
    async updateRow(categoryId, rowId, body) {
        return this.categoryService.updateRow(rowId, body.data);
    }
    async deleteRow(categoryId, rowId) {
        await this.categoryService.deleteRow(rowId);
        return { message: 'Row deleted successfully' };
    }
    async deleteAllRows(categoryId) {
        await this.categoryService.deleteAllRowsByCategory(categoryId);
        return { message: 'All rows deleted successfully' };
    }
};
exports.DynamicCategoryController = DynamicCategoryController;
__decorate([
    (0, common_1.Get)(),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], DynamicCategoryController.prototype, "findAll", null);
__decorate([
    (0, common_1.Get)(':id'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], DynamicCategoryController.prototype, "findOne", null);
__decorate([
    (0, common_1.Post)(),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], DynamicCategoryController.prototype, "create", null);
__decorate([
    (0, common_1.Put)(':id'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], DynamicCategoryController.prototype, "update", null);
__decorate([
    (0, common_1.Delete)(':id'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], DynamicCategoryController.prototype, "delete", null);
__decorate([
    (0, common_1.Get)(':id/rows'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], DynamicCategoryController.prototype, "findRows", null);
__decorate([
    (0, common_1.Post)(':id/rows'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], DynamicCategoryController.prototype, "createRow", null);
__decorate([
    (0, common_1.Get)(':id/export'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Res)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], DynamicCategoryController.prototype, "exportExcel", null);
__decorate([
    (0, common_1.Post)(':id/import'),
    (0, common_1.UseInterceptors)((0, platform_express_1.FileInterceptor)('file')),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.UploadedFile)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], DynamicCategoryController.prototype, "importExcel", null);
__decorate([
    (0, common_1.Post)('cleanup-duplicates'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], DynamicCategoryController.prototype, "cleanupDuplicates", null);
__decorate([
    (0, common_1.Get)('by-name/:name/export'),
    __param(0, (0, common_1.Param)('name')),
    __param(1, (0, common_1.Res)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], DynamicCategoryController.prototype, "exportByName", null);
__decorate([
    (0, common_1.Post)('by-name/:name/import'),
    (0, common_1.UseInterceptors)((0, platform_express_1.FileInterceptor)('file')),
    __param(0, (0, common_1.Param)('name')),
    __param(1, (0, common_1.UploadedFile)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], DynamicCategoryController.prototype, "importByName", null);
__decorate([
    (0, common_1.Post)('sync-data'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], DynamicCategoryController.prototype, "syncData", null);
__decorate([
    (0, common_1.Put)(':categoryId/rows/:rowId'),
    __param(0, (0, common_1.Param)('categoryId')),
    __param(1, (0, common_1.Param)('rowId')),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number, Number, Object]),
    __metadata("design:returntype", Promise)
], DynamicCategoryController.prototype, "updateRow", null);
__decorate([
    (0, common_1.Delete)(':categoryId/rows/:rowId'),
    __param(0, (0, common_1.Param)('categoryId')),
    __param(1, (0, common_1.Param)('rowId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number, Number]),
    __metadata("design:returntype", Promise)
], DynamicCategoryController.prototype, "deleteRow", null);
__decorate([
    (0, common_1.Delete)(':categoryId/rows'),
    __param(0, (0, common_1.Param)('categoryId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number]),
    __metadata("design:returntype", Promise)
], DynamicCategoryController.prototype, "deleteAllRows", null);
exports.DynamicCategoryController = DynamicCategoryController = __decorate([
    (0, common_1.Controller)('admin/categories'),
    __metadata("design:paramtypes", [dynamic_category_service_1.DynamicCategoryService,
        cleanup_categories_service_1.CleanupCategoriesService,
        data_sync_service_1.DataSyncService])
], DynamicCategoryController);
//# sourceMappingURL=dynamic-category.controller.js.map