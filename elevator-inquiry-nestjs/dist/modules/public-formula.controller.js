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
var PublicFormulaController_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.PublicFormulaController = void 0;
const common_1 = require("@nestjs/common");
const formula_service_1 = require("./formula.service");
const formula_evaluator_service_1 = require("./formula-evaluator.service");
const calculate_parts_dto_1 = require("./dto/calculate-parts.dto");
let PublicFormulaController = PublicFormulaController_1 = class PublicFormulaController {
    formulaService;
    formulaEvaluator;
    logger = new common_1.Logger(PublicFormulaController_1.name);
    constructor(formulaService, formulaEvaluator) {
        this.formulaService = formulaService;
        this.formulaEvaluator = formulaEvaluator;
    }
    async calculateParts(inputs) {
        try {
            this.logger.log('Received calculate-parts request');
            this.logger.debug(`Input data: ${JSON.stringify(inputs)}`);
            if (!inputs.capacity || !inputs.floors || !inputs.buildingType) {
                return {
                    success: false,
                    error: 'Missing required fields: capacity, floors, buildingType',
                };
            }
            if (!inputs.stops) {
                inputs.stops = inputs.floors;
            }
            const result = await this.formulaEvaluator.evaluateAll(inputs);
            return result;
        }
        catch (error) {
            this.logger.error(`Calculate parts error: ${error.message}`);
            return {
                success: false,
                data: {
                    building_info: {},
                    parts: {},
                    totals: { totalQuantity: 0, totalPrice: 0 },
                },
                errors: [error.message],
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
                    targetSection: f.targetSection,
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
    __metadata("design:paramtypes", [calculate_parts_dto_1.CalculatePartsDto]),
    __metadata("design:returntype", Promise)
], PublicFormulaController.prototype, "calculateParts", null);
__decorate([
    (0, common_1.Post)('list'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], PublicFormulaController.prototype, "listFormulas", null);
exports.PublicFormulaController = PublicFormulaController = PublicFormulaController_1 = __decorate([
    (0, common_1.Controller)('api/public/formulas'),
    __metadata("design:paramtypes", [formula_service_1.FormulaService,
        formula_evaluator_service_1.FormulaEvaluatorService])
], PublicFormulaController);
//# sourceMappingURL=public-formula.controller.js.map