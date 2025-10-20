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
exports.PublicCategoryController = void 0;
const common_1 = require("@nestjs/common");
const dynamic_category_service_1 = require("./dynamic-category/dynamic-category.service");
let PublicCategoryController = class PublicCategoryController {
    categoryService;
    constructor(categoryService) {
        this.categoryService = categoryService;
    }
    async getAllCategories() {
        return this.categoryService.findAllCategories();
    }
    async getCategoryBySection(section) {
        return this.categoryService.findCategoryByDisplaySection(section);
    }
    async getCategoryRowsBySection(section) {
        const category = await this.categoryService.findCategoryByDisplaySection(section);
        if (!category) {
            return { error: 'Category not found for this section' };
        }
        return this.categoryService.findRowsByCategory(category.id);
    }
    async getCategoryById(id) {
        return this.categoryService.findCategoryById(parseInt(id));
    }
    async getCategoryByName(name) {
        return this.categoryService.findCategoryByName(name);
    }
    async getCategoryRows(id) {
        return this.categoryService.findRowsByCategory(parseInt(id));
    }
    async getCategoryRowsByName(name) {
        const category = await this.categoryService.findCategoryByName(name);
        if (!category) {
            return { error: 'Category not found' };
        }
        return this.categoryService.findRowsByCategory(category.id);
    }
};
exports.PublicCategoryController = PublicCategoryController;
__decorate([
    (0, common_1.Get)(),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], PublicCategoryController.prototype, "getAllCategories", null);
__decorate([
    (0, common_1.Get)('by-section/:section'),
    __param(0, (0, common_1.Param)('section')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], PublicCategoryController.prototype, "getCategoryBySection", null);
__decorate([
    (0, common_1.Get)('by-section/:section/rows'),
    __param(0, (0, common_1.Param)('section')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], PublicCategoryController.prototype, "getCategoryRowsBySection", null);
__decorate([
    (0, common_1.Get)(':id'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], PublicCategoryController.prototype, "getCategoryById", null);
__decorate([
    (0, common_1.Get)('name/:name'),
    __param(0, (0, common_1.Param)('name')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], PublicCategoryController.prototype, "getCategoryByName", null);
__decorate([
    (0, common_1.Get)(':id/rows'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], PublicCategoryController.prototype, "getCategoryRows", null);
__decorate([
    (0, common_1.Get)('name/:name/rows'),
    __param(0, (0, common_1.Param)('name')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], PublicCategoryController.prototype, "getCategoryRowsByName", null);
exports.PublicCategoryController = PublicCategoryController = __decorate([
    (0, common_1.Controller)('api/categories'),
    __metadata("design:paramtypes", [dynamic_category_service_1.DynamicCategoryService])
], PublicCategoryController);
//# sourceMappingURL=public-category.controller.js.map