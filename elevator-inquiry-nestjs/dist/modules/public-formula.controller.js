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
exports.PublicFormulaController = void 0;
const common_1 = require("@nestjs/common");
const formula_service_1 = require("./formula.service");
let PublicFormulaController = class PublicFormulaController {
    formulaService;
    constructor(formulaService) {
        this.formulaService = formulaService;
    }
    async calculateParts(userInputs) {
        try {
            const result = await this.formulaService.calculateParts(userInputs);
            return {
                success: true,
                data: result,
            };
        }
        catch (error) {
            return {
                success: false,
                error: error.message,
            };
        }
    }
    async listFormulas() {
        try {
            const formulas = await this.formulaService.findAllFormulas();
            return {
                success: true,
                data: formulas.filter(f => f.isActive).map(f => ({
                    id: f.id,
                    name: f.name,
                    category: f.category,
                    description: f.description,
                })),
            };
        }
        catch (error) {
            return {
                success: false,
                error: error.message,
            };
        }
    }
};
exports.PublicFormulaController = PublicFormulaController;
__decorate([
    (0, common_1.Post)('calculate-parts'),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], PublicFormulaController.prototype, "calculateParts", null);
__decorate([
    (0, common_1.Post)('list'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], PublicFormulaController.prototype, "listFormulas", null);
exports.PublicFormulaController = PublicFormulaController = __decorate([
    (0, common_1.Controller)('api/public/formulas'),
    __metadata("design:paramtypes", [formula_service_1.FormulaService])
], PublicFormulaController);
//# sourceMappingURL=public-formula.controller.js.map