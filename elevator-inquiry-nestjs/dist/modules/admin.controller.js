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
    async getAllMotors() {
        return this.adminService.findAllMotors();
    }
    async createMotor(motorData) {
        return this.adminService.createMotor(motorData);
    }
    async getMotor(id) {
        return this.adminService.findMotorById(id);
    }
    async updateMotor(id, motorData) {
        return this.adminService.updateMotor(id, motorData);
    }
    async deleteMotor(id) {
        await this.adminService.deleteMotor(id);
        return { message: 'Motor deleted successfully' };
    }
    async getAllSheaves() {
        return this.adminService.findAllSheaves();
    }
    async createSheave(sheaveData) {
        return this.adminService.createSheave(sheaveData);
    }
    async getSheave(id) {
        return this.adminService.findSheaveById(id);
    }
    async updateSheave(id, sheaveData) {
        return this.adminService.updateSheave(id, sheaveData);
    }
    async deleteSheave(id) {
        await this.adminService.deleteSheave(id);
        return { message: 'Sheave deleted successfully' };
    }
    async getAllRopes() {
        return this.adminService.findAllRopes();
    }
    async createRope(ropeData) {
        return this.adminService.createRope(ropeData);
    }
    async getRope(id) {
        return this.adminService.findRopeById(id);
    }
    async updateRope(id, ropeData) {
        return this.adminService.updateRope(id, ropeData);
    }
    async deleteRope(id) {
        await this.adminService.deleteRope(id);
        return { message: 'Rope deleted successfully' };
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
    async getAllLiners() {
        return this.adminService.findAllLiners();
    }
    async createLiner(linerData) {
        return this.adminService.createLiner(linerData);
    }
    async getLiner(id) {
        return this.adminService.findLinerById(id);
    }
    async updateLiner(id, linerData) {
        return this.adminService.updateLiner(id, linerData);
    }
    async deleteLiner(id) {
        await this.adminService.deleteLiner(id);
        return { message: 'Liner deleted successfully' };
    }
    async getAllSwitches() {
        return this.adminService.findAllSwitches();
    }
    async createSwitch(switchData) {
        return this.adminService.createSwitch(switchData);
    }
    async getSwitch(id) {
        return this.adminService.findSwitchById(id);
    }
    async updateSwitch(id, switchData) {
        return this.adminService.updateSwitch(id, switchData);
    }
    async deleteSwitch(id) {
        await this.adminService.deleteSwitch(id);
        return { message: 'Switch deleted successfully' };
    }
    async getAllDrives() {
        return this.adminService.findAllDrives();
    }
    async createDrive(driveData) {
        return this.adminService.createDrive(driveData);
    }
    async getDrive(id) {
        return this.adminService.findDriveById(id);
    }
    async updateDrive(id, driveData) {
        return this.adminService.updateDrive(id, driveData);
    }
    async deleteDrive(id) {
        await this.adminService.deleteDrive(id);
        return { message: 'Drive deleted successfully' };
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
    (0, common_1.Get)('motors'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], AdminController.prototype, "getAllMotors", null);
__decorate([
    (0, common_1.Post)('motors'),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], AdminController.prototype, "createMotor", null);
__decorate([
    (0, common_1.Get)('motors/:id'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number]),
    __metadata("design:returntype", Promise)
], AdminController.prototype, "getMotor", null);
__decorate([
    (0, common_1.Put)('motors/:id'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number, Object]),
    __metadata("design:returntype", Promise)
], AdminController.prototype, "updateMotor", null);
__decorate([
    (0, common_1.Delete)('motors/:id'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number]),
    __metadata("design:returntype", Promise)
], AdminController.prototype, "deleteMotor", null);
__decorate([
    (0, common_1.Get)('sheaves'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], AdminController.prototype, "getAllSheaves", null);
__decorate([
    (0, common_1.Post)('sheaves'),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], AdminController.prototype, "createSheave", null);
__decorate([
    (0, common_1.Get)('sheaves/:id'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number]),
    __metadata("design:returntype", Promise)
], AdminController.prototype, "getSheave", null);
__decorate([
    (0, common_1.Put)('sheaves/:id'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number, Object]),
    __metadata("design:returntype", Promise)
], AdminController.prototype, "updateSheave", null);
__decorate([
    (0, common_1.Delete)('sheaves/:id'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number]),
    __metadata("design:returntype", Promise)
], AdminController.prototype, "deleteSheave", null);
__decorate([
    (0, common_1.Get)('ropes'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], AdminController.prototype, "getAllRopes", null);
__decorate([
    (0, common_1.Post)('ropes'),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], AdminController.prototype, "createRope", null);
__decorate([
    (0, common_1.Get)('ropes/:id'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number]),
    __metadata("design:returntype", Promise)
], AdminController.prototype, "getRope", null);
__decorate([
    (0, common_1.Put)('ropes/:id'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number, Object]),
    __metadata("design:returntype", Promise)
], AdminController.prototype, "updateRope", null);
__decorate([
    (0, common_1.Delete)('ropes/:id'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number]),
    __metadata("design:returntype", Promise)
], AdminController.prototype, "deleteRope", null);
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
    (0, common_1.Get)('liners'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], AdminController.prototype, "getAllLiners", null);
__decorate([
    (0, common_1.Post)('liners'),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], AdminController.prototype, "createLiner", null);
__decorate([
    (0, common_1.Get)('liners/:id'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number]),
    __metadata("design:returntype", Promise)
], AdminController.prototype, "getLiner", null);
__decorate([
    (0, common_1.Put)('liners/:id'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number, Object]),
    __metadata("design:returntype", Promise)
], AdminController.prototype, "updateLiner", null);
__decorate([
    (0, common_1.Delete)('liners/:id'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number]),
    __metadata("design:returntype", Promise)
], AdminController.prototype, "deleteLiner", null);
__decorate([
    (0, common_1.Get)('switches'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], AdminController.prototype, "getAllSwitches", null);
__decorate([
    (0, common_1.Post)('switches'),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], AdminController.prototype, "createSwitch", null);
__decorate([
    (0, common_1.Get)('switches/:id'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number]),
    __metadata("design:returntype", Promise)
], AdminController.prototype, "getSwitch", null);
__decorate([
    (0, common_1.Put)('switches/:id'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number, Object]),
    __metadata("design:returntype", Promise)
], AdminController.prototype, "updateSwitch", null);
__decorate([
    (0, common_1.Delete)('switches/:id'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number]),
    __metadata("design:returntype", Promise)
], AdminController.prototype, "deleteSwitch", null);
__decorate([
    (0, common_1.Get)('drives'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], AdminController.prototype, "getAllDrives", null);
__decorate([
    (0, common_1.Post)('drives'),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], AdminController.prototype, "createDrive", null);
__decorate([
    (0, common_1.Get)('drives/:id'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number]),
    __metadata("design:returntype", Promise)
], AdminController.prototype, "getDrive", null);
__decorate([
    (0, common_1.Put)('drives/:id'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number, Object]),
    __metadata("design:returntype", Promise)
], AdminController.prototype, "updateDrive", null);
__decorate([
    (0, common_1.Delete)('drives/:id'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number]),
    __metadata("design:returntype", Promise)
], AdminController.prototype, "deleteDrive", null);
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