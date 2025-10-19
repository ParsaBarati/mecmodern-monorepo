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
var FormulaEvaluatorService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.FormulaEvaluatorService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const formula_entity_1 = require("../entities/formula.entity");
const lookup_table_entity_1 = require("../entities/lookup-table.entity");
const formula_parser_service_1 = require("./formula-parser.service");
let FormulaEvaluatorService = FormulaEvaluatorService_1 = class FormulaEvaluatorService {
    formulaRepository;
    lookupTableRepository;
    formulaParser;
    logger = new common_1.Logger(FormulaEvaluatorService_1.name);
    constructor(formulaRepository, lookupTableRepository, formulaParser) {
        this.formulaRepository = formulaRepository;
        this.lookupTableRepository = lookupTableRepository;
        this.formulaParser = formulaParser;
    }
    async evaluateAll(inputs) {
        const errors = [];
        try {
            this.logger.log('Starting formula evaluation...');
            this.logger.debug(`Inputs: ${JSON.stringify(inputs)}`);
            const formulas = await this.formulaRepository.find({
                where: { isActive: true },
                order: { priority: 'ASC' },
            });
            this.logger.log(`Loaded ${formulas.length} active formulas`);
            const lookupTables = await this.lookupTableRepository.find({
                where: { isActive: true },
            });
            this.logger.log(`Loaded ${lookupTables.length} lookup tables`);
            const lookupTablesMap = new Map();
            for (const table of lookupTables) {
                try {
                    const data = JSON.parse(table.data);
                    lookupTablesMap.set(table.name, data);
                    this.logger.debug(`Loaded lookup table: ${table.name}`);
                }
                catch (error) {
                    this.logger.error(`Failed to parse lookup table ${table.name}: ${error.message}`);
                    errors.push(`Failed to load lookup table: ${table.name}`);
                }
            }
            const context = new Map();
            context.set('capacity', inputs.capacity);
            context.set('floors', inputs.floors);
            context.set('stops', inputs.stops || inputs.floors);
            if (inputs.pitDepth && inputs.pitDepth > 0) {
                context.set('pitDepth', inputs.pitDepth);
                this.logger.log(`User provided pitDepth: ${inputs.pitDepth}`);
            }
            context.set('buildingType', inputs.buildingType);
            if (inputs.speed) {
                context.set('speed', inputs.speed);
            }
            if (inputs.mechanicalCategory) {
                context.set('mechanicalCategory', inputs.mechanicalCategory);
            }
            if (inputs.heights && inputs.heights.length > 0) {
                const avgHeight = inputs.heights.reduce((sum, h) => sum + h.height, 0) /
                    inputs.heights.length;
                context.set('heights', inputs.heights);
                context.set('calculatedAvgHeight', avgHeight);
            }
            lookupTablesMap.forEach((data, name) => {
                context.set(`__table__${name}`, data);
            });
            const sortedFormulas = this.resolveDependencies(formulas);
            this.logger.log(`Sorted ${sortedFormulas.length} formulas by dependencies`);
            const buildingInfo = {};
            const parts = {};
            for (let i = 0; i < sortedFormulas.length; i++) {
                const formula = sortedFormulas[i];
                try {
                    this.logger.debug(`[${i + 1}/${sortedFormulas.length}] Evaluating: ${formula.name} (${formula.cell})`);
                    const result = this.evaluateFormula(formula, context, lookupTablesMap);
                    if (formula.outputs) {
                        context.set(formula.outputs, result);
                        this.logger.debug(`  → Stored as "${formula.outputs}": ${result}`);
                    }
                    if (formula.cell) {
                        context.set(formula.cell, result);
                    }
                    if (formula.category === 'building_info') {
                        buildingInfo[formula.outputs || formula.name] = result;
                    }
                    else if (formula.part && formula.field) {
                        if (!parts[formula.part]) {
                            parts[formula.part] = {};
                        }
                        parts[formula.part][formula.field] = result;
                    }
                }
                catch (error) {
                    const errorMsg = `Formula "${formula.name}" failed: ${error.message}`;
                    this.logger.error(errorMsg);
                    errors.push(errorMsg);
                }
            }
            const totals = this.calculateTotals(parts);
            const result = {
                success: errors.length === 0,
                data: {
                    building_info: buildingInfo,
                    parts,
                    totals,
                },
                errors: errors.length > 0 ? errors : undefined,
            };
            this.logger.log('Formula evaluation completed');
            return result;
        }
        catch (error) {
            this.logger.error(`Formula evaluation failed: ${error.message}`);
            return {
                success: false,
                data: {
                    building_info: {},
                    parts: {},
                    totals: { totalQuantity: 0, totalPrice: 0 },
                },
                errors: [error.message, ...errors],
            };
        }
    }
    evaluateFormula(formula, context, lookupTables) {
        try {
            return this.formulaParser.parseAndEvaluate(formula.formula, context, lookupTables);
        }
        catch (error) {
            throw new Error(`${error.message} (cell: ${formula.cell})`);
        }
    }
    resolveDependencies(formulas) {
        const graph = new Map();
        const formulaMap = new Map();
        for (const formula of formulas) {
            const outputKey = formula.outputs || formula.cell || formula.name;
            formulaMap.set(outputKey, formula);
            graph.set(outputKey, new Set());
        }
        for (const formula of formulas) {
            const outputKey = formula.outputs || formula.cell || formula.name;
            const dependencies = new Set();
            if (formula.inputs && Array.isArray(formula.inputs)) {
                for (const input of formula.inputs) {
                    for (const [key] of formulaMap) {
                        const otherFormula = formulaMap.get(key);
                        if (otherFormula &&
                            (otherFormula.cell === input || otherFormula.outputs === input)) {
                            dependencies.add(key);
                        }
                    }
                }
            }
            const cellRefs = this.formulaParser.extractCellReferences(formula.formula);
            for (const cellRef of cellRefs) {
                for (const [key] of formulaMap) {
                    const otherFormula = formulaMap.get(key);
                    if (otherFormula && otherFormula.cell === cellRef) {
                        dependencies.add(key);
                    }
                }
            }
            graph.set(outputKey, dependencies);
        }
        const sorted = [];
        const inDegree = new Map();
        for (const [node] of graph) {
            inDegree.set(node, 0);
        }
        for (const [, dependencies] of graph) {
            for (const dep of dependencies) {
                inDegree.set(dep, (inDegree.get(dep) || 0) + 1);
            }
        }
        const queue = [];
        for (const [node, degree] of inDegree) {
            if (degree === 0) {
                queue.push(node);
            }
        }
        while (queue.length > 0) {
            const node = queue.shift();
            const formula = formulaMap.get(node);
            if (formula) {
                sorted.push(formula);
            }
            const dependencies = graph.get(node) || new Set();
            for (const dep of dependencies) {
                const newDegree = (inDegree.get(dep) || 0) - 1;
                inDegree.set(dep, newDegree);
                if (newDegree === 0) {
                    queue.push(dep);
                }
            }
        }
        if (sorted.length < formulas.length) {
            this.logger.warn(`Circular dependency detected or unresolved dependencies. Sorted ${sorted.length}/${formulas.length} formulas`);
            const remaining = formulas.filter((f) => !sorted.includes(f));
            sorted.push(...remaining);
        }
        return sorted;
    }
    calculateTotals(parts) {
        let totalQuantity = 0;
        let totalPrice = 0;
        for (const part of Object.values(parts)) {
            if (typeof part === 'object') {
                if (part.quantity) {
                    totalQuantity += parseFloat(part.quantity) || 0;
                }
                if (part.totalPrice) {
                    totalPrice += parseFloat(part.totalPrice) || 0;
                }
            }
        }
        return { totalQuantity, totalPrice };
    }
};
exports.FormulaEvaluatorService = FormulaEvaluatorService;
exports.FormulaEvaluatorService = FormulaEvaluatorService = FormulaEvaluatorService_1 = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(formula_entity_1.Formula)),
    __param(1, (0, typeorm_1.InjectRepository)(lookup_table_entity_1.LookupTable)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository,
        formula_parser_service_1.FormulaParserService])
], FormulaEvaluatorService);
//# sourceMappingURL=formula-evaluator.service.js.map