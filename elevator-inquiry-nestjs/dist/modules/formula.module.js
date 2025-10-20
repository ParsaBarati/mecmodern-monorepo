"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.FormulaModule = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const formula_entity_1 = require("../entities/formula.entity");
const lookup_table_entity_1 = require("../entities/lookup-table.entity");
const category_entity_1 = require("../entities/category.entity");
const category_row_entity_1 = require("../entities/category-row.entity");
const formula_service_1 = require("./formula.service");
const formula_controller_1 = require("./formula.controller");
const public_formula_controller_1 = require("./public-formula.controller");
const seed_formulas_service_1 = require("./seed-formulas.service");
const formula_functions_service_1 = require("./formula-functions.service");
const formula_parser_service_1 = require("./formula-parser.service");
const formula_evaluator_service_1 = require("./formula-evaluator.service");
let FormulaModule = class FormulaModule {
};
exports.FormulaModule = FormulaModule;
exports.FormulaModule = FormulaModule = __decorate([
    (0, common_1.Module)({
        imports: [typeorm_1.TypeOrmModule.forFeature([formula_entity_1.Formula, lookup_table_entity_1.LookupTable, category_entity_1.Category, category_row_entity_1.CategoryRow])],
        controllers: [formula_controller_1.FormulaController, public_formula_controller_1.PublicFormulaController],
        providers: [
            formula_service_1.FormulaService,
            seed_formulas_service_1.SeedFormulasService,
            formula_functions_service_1.FormulaFunctionsService,
            formula_parser_service_1.FormulaParserService,
            formula_evaluator_service_1.FormulaEvaluatorService,
        ],
        exports: [formula_service_1.FormulaService, formula_evaluator_service_1.FormulaEvaluatorService],
    })
], FormulaModule);
//# sourceMappingURL=formula.module.js.map