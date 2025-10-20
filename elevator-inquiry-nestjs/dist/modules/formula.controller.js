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
exports.FormulaController = void 0;
const common_1 = require("@nestjs/common");
const formula_service_1 = require("./formula.service");
const seed_formulas_service_1 = require("./seed-formulas.service");
const jwt_auth_guard_1 = require("./jwt-auth.guard");
let FormulaController = class FormulaController {
    formulaService;
    seedFormulasService;
    constructor(formulaService, seedFormulasService) {
        this.formulaService = formulaService;
        this.seedFormulasService = seedFormulasService;
    }
    async getAllFormulas() {
        return this.formulaService.findAllFormulas();
    }
    async getAvailableVariables() {
        return this.formulaService.getAvailableVariables();
    }
    async getTargetSections() {
        return this.formulaService.getTargetSections();
    }
    async getCalculationTypes() {
        return this.formulaService.getCalculationTypes();
    }
    async getFormulasBySection(section) {
        return this.formulaService.findFormulasBySection(section);
    }
    async getFormulaById(id) {
        return this.formulaService.findFormulaById(id);
    }
    async createFormula(formulaData) {
        return this.formulaService.createFormula(formulaData);
    }
    async updateFormula(id, formulaData) {
        return this.formulaService.updateFormula(id, formulaData);
    }
    async deleteFormula(id) {
        return this.formulaService.deleteFormula(id);
    }
    async deleteAllFormulas() {
        return this.formulaService.deleteAllFormulas();
    }
    async getAllLookupTables() {
        return this.formulaService.findAllLookupTables();
    }
    async getLookupTableById(id) {
        return this.formulaService.findLookupTableById(id);
    }
    async createLookupTable(tableData) {
        return this.formulaService.createLookupTable(tableData);
    }
    async updateLookupTable(id, tableData) {
        return this.formulaService.updateLookupTable(id, tableData);
    }
    async deleteLookupTable(id) {
        return this.formulaService.deleteLookupTable(id);
    }
    async seedFormulas() {
        console.log('\n\n');
        console.log('═══════════════════════════════════════════════════════════');
        console.log('🚀 [CONTROLLER] Seed endpoint called!');
        console.log('🚀 [CONTROLLER] URL: POST /api/admin/formulas/seed');
        console.log('═══════════════════════════════════════════════════════════');
        console.log('\n');
        try {
            console.log('🚀 [CONTROLLER] Calling seedFormulasService.seedFormulas()...');
            await this.seedFormulasService.seedFormulas();
            console.log('\n🎉 [CONTROLLER] Seed completed successfully!');
            return {
                success: true,
                message: 'فرمول‌ها با موفقیت بارگذاری شدند',
            };
        }
        catch (error) {
            console.error('\n❌ [CONTROLLER] Seed failed with error:');
            console.error('Error message:', error.message);
            console.error('Error stack:', error.stack);
            return {
                success: false,
                message: 'خطا در بارگذاری فرمول‌ها',
                error: error.message,
            };
        }
    }
};
exports.FormulaController = FormulaController;
__decorate([
    (0, common_1.Get)(),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], FormulaController.prototype, "getAllFormulas", null);
__decorate([
    (0, common_1.Get)('metadata/variables'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], FormulaController.prototype, "getAvailableVariables", null);
__decorate([
    (0, common_1.Get)('metadata/sections'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], FormulaController.prototype, "getTargetSections", null);
__decorate([
    (0, common_1.Get)('metadata/calculation-types'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], FormulaController.prototype, "getCalculationTypes", null);
__decorate([
    (0, common_1.Get)('section/:section'),
    __param(0, (0, common_1.Param)('section')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], FormulaController.prototype, "getFormulasBySection", null);
__decorate([
    (0, common_1.Get)(':id'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number]),
    __metadata("design:returntype", Promise)
], FormulaController.prototype, "getFormulaById", null);
__decorate([
    (0, common_1.Post)(),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], FormulaController.prototype, "createFormula", null);
__decorate([
    (0, common_1.Put)(':id'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number, Object]),
    __metadata("design:returntype", Promise)
], FormulaController.prototype, "updateFormula", null);
__decorate([
    (0, common_1.Delete)(':id'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number]),
    __metadata("design:returntype", Promise)
], FormulaController.prototype, "deleteFormula", null);
__decorate([
    (0, common_1.Delete)(),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], FormulaController.prototype, "deleteAllFormulas", null);
__decorate([
    (0, common_1.Get)('lookup-tables/all'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], FormulaController.prototype, "getAllLookupTables", null);
__decorate([
    (0, common_1.Get)('lookup-tables/:id'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number]),
    __metadata("design:returntype", Promise)
], FormulaController.prototype, "getLookupTableById", null);
__decorate([
    (0, common_1.Post)('lookup-tables'),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], FormulaController.prototype, "createLookupTable", null);
__decorate([
    (0, common_1.Put)('lookup-tables/:id'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number, Object]),
    __metadata("design:returntype", Promise)
], FormulaController.prototype, "updateLookupTable", null);
__decorate([
    (0, common_1.Delete)('lookup-tables/:id'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number]),
    __metadata("design:returntype", Promise)
], FormulaController.prototype, "deleteLookupTable", null);
__decorate([
    (0, common_1.Post)('seed'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], FormulaController.prototype, "seedFormulas", null);
exports.FormulaController = FormulaController = __decorate([
    (0, common_1.Controller)('api/admin/formulas'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    __metadata("design:paramtypes", [formula_service_1.FormulaService,
        seed_formulas_service_1.SeedFormulasService])
], FormulaController);
//# sourceMappingURL=formula.controller.js.map