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
exports.FormulaService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const formula_entity_1 = require("../entities/formula.entity");
const lookup_table_entity_1 = require("../entities/lookup-table.entity");
let FormulaService = class FormulaService {
    formulaRepository;
    lookupTableRepository;
    constructor(formulaRepository, lookupTableRepository) {
        this.formulaRepository = formulaRepository;
        this.lookupTableRepository = lookupTableRepository;
    }
    async findAllFormulas() {
        return this.formulaRepository.find({
            order: {
                category: 'ASC',
                priority: 'ASC',
                name: 'ASC',
            },
        });
    }
    async findFormulaById(id) {
        return this.formulaRepository.findOne({ where: { id } });
    }
    async findFormulasByCategory(category) {
        return this.formulaRepository.find({
            where: { category, isActive: true },
            order: { priority: 'ASC', name: 'ASC' },
        });
    }
    async createFormula(formulaData) {
        const formula = this.formulaRepository.create(formulaData);
        return this.formulaRepository.save(formula);
    }
    async updateFormula(id, formulaData) {
        await this.formulaRepository.update(id, formulaData);
        return this.findFormulaById(id);
    }
    async deleteFormula(id) {
        await this.formulaRepository.delete(id);
    }
    async findAllLookupTables() {
        return this.lookupTableRepository.find({
            order: { name: 'ASC' },
        });
    }
    async findLookupTableById(id) {
        return this.lookupTableRepository.findOne({ where: { id } });
    }
    async findLookupTableByName(name) {
        return this.lookupTableRepository.findOne({ where: { name, isActive: true } });
    }
    async createLookupTable(tableData) {
        const table = this.lookupTableRepository.create(tableData);
        return this.lookupTableRepository.save(table);
    }
    async updateLookupTable(id, tableData) {
        await this.lookupTableRepository.update(id, tableData);
        return this.findLookupTableById(id);
    }
    async deleteLookupTable(id) {
        await this.lookupTableRepository.delete(id);
    }
    async evaluateFormula(formula, context) {
        try {
            let jsFormula = this.convertExcelFormulaToJS(formula.formula, context);
            const result = this.safeEval(jsFormula, context);
            return result;
        }
        catch (error) {
            console.error(`Error evaluating formula ${formula.name}:`, error);
            throw new Error(`Failed to evaluate formula: ${error.message}`);
        }
    }
    async calculateParts(userInputs) {
        const buildingFormulas = await this.findFormulasByCategory('building_info');
        const buildingInfo = {};
        for (const formula of buildingFormulas) {
            const result = await this.evaluateFormula(formula, { ...userInputs, ...buildingInfo });
            if (formula.outputs) {
                buildingInfo[formula.outputs] = result;
            }
        }
        const partSelectionFormulas = await this.findFormulasByCategory('part_selection');
        const selectedParts = {};
        for (const formula of partSelectionFormulas) {
            const result = await this.evaluateFormula(formula, { ...userInputs, ...buildingInfo });
            if (formula.part && formula.field) {
                if (!selectedParts[formula.part]) {
                    selectedParts[formula.part] = {};
                }
                selectedParts[formula.part][formula.field] = result;
            }
        }
        const quantityFormulas = await this.findFormulasByCategory('quantity_calculation');
        for (const formula of quantityFormulas) {
            const result = await this.evaluateFormula(formula, { ...userInputs, ...buildingInfo, ...selectedParts });
            if (formula.part && formula.field) {
                if (!selectedParts[formula.part]) {
                    selectedParts[formula.part] = {};
                }
                selectedParts[formula.part][formula.field] = result;
            }
        }
        const priceFormulas = await this.findFormulasByCategory('price_lookup');
        for (const formula of priceFormulas) {
            const result = await this.evaluateFormula(formula, { ...userInputs, ...buildingInfo, ...selectedParts });
            if (formula.part && formula.field) {
                if (!selectedParts[formula.part]) {
                    selectedParts[formula.part] = {};
                }
                selectedParts[formula.part][formula.field] = result;
            }
        }
        const totalPriceFormulas = await this.findFormulasByCategory('total_price');
        for (const formula of totalPriceFormulas) {
            const result = await this.evaluateFormula(formula, { ...userInputs, ...buildingInfo, ...selectedParts });
            if (formula.part && formula.field) {
                if (!selectedParts[formula.part]) {
                    selectedParts[formula.part] = {};
                }
                selectedParts[formula.part][formula.field] = result;
            }
        }
        return {
            buildingInfo,
            parts: selectedParts,
            userInputs,
        };
    }
    convertExcelFormulaToJS(excelFormula, context) {
        let jsFormula = excelFormula;
        jsFormula = jsFormula.replace(/IF\s*\(/gi, 'this.IF(');
        jsFormula = jsFormula.replace(/AND\s*\(/gi, 'this.AND(');
        jsFormula = jsFormula.replace(/OR\s*\(/gi, 'this.OR(');
        jsFormula = jsFormula.replace(/ROUNDUP\s*\(/gi, 'this.ROUNDUP(');
        jsFormula = jsFormula.replace(/VLOOKUP\s*\(/gi, 'await this.VLOOKUP(');
        jsFormula = jsFormula.replace(/HLOOKUP\s*\(/gi, 'await this.HLOOKUP(');
        jsFormula = jsFormula.replace(/ISNUMBER\s*\(/gi, 'this.ISNUMBER(');
        jsFormula = jsFormula.replace(/SEARCH\s*\(/gi, 'this.SEARCH(');
        jsFormula = jsFormula.replace(/\bC1\b/g, 'context.capacity');
        jsFormula = jsFormula.replace(/\bC2\b/g, 'context.floors');
        jsFormula = jsFormula.replace(/\bC3\b/g, 'context.buildingType');
        jsFormula = jsFormula.replace(/\bC4\b/g, 'context.floorHeight');
        jsFormula = jsFormula.replace(/\bC5\b/g, 'context.pitDepth');
        jsFormula = jsFormula.replace(/\bC6\b/g, 'context.motorType');
        return jsFormula;
    }
    safeEval(expression, context) {
        const func = new Function(...Object.keys(context), `return ${expression}`);
        return func(...Object.values(context));
    }
    IF(condition, trueValue, falseValue) {
        return condition ? trueValue : falseValue;
    }
    AND(...args) {
        return args.every(arg => arg);
    }
    OR(...args) {
        return args.some(arg => arg);
    }
    ROUNDUP(value, decimals) {
        const multiplier = Math.pow(10, decimals);
        return Math.ceil(value * multiplier) / multiplier;
    }
    ISNUMBER(value) {
        return typeof value === 'number' && !isNaN(value);
    }
    SEARCH(searchText, withinText) {
        const index = withinText.indexOf(searchText);
        return index >= 0 ? index + 1 : -1;
    }
    async VLOOKUP(lookupValue, tableName, colIndex, rangeLookup = false) {
        const table = await this.findLookupTableByName(tableName);
        if (!table || !table.data) {
            throw new Error(`Lookup table ${tableName} not found`);
        }
        const data = table.data;
        if (Array.isArray(data)) {
            for (const row of data) {
                if (row[0] === lookupValue) {
                    return row[colIndex - 1];
                }
            }
        }
        else if (typeof data === 'object') {
            return data[lookupValue];
        }
        return null;
    }
    async HLOOKUP(lookupValue, tableName, rowIndex, rangeLookup = false) {
        const table = await this.findLookupTableByName(tableName);
        if (!table || !table.data) {
            throw new Error(`Lookup table ${tableName} not found`);
        }
        const data = table.data;
        if (typeof data === 'object') {
            return data[lookupValue];
        }
        return null;
    }
};
exports.FormulaService = FormulaService;
exports.FormulaService = FormulaService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(formula_entity_1.Formula)),
    __param(1, (0, typeorm_1.InjectRepository)(lookup_table_entity_1.LookupTable)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository])
], FormulaService);
//# sourceMappingURL=formula.service.js.map