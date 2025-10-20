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
var FormulaParserService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.FormulaParserService = void 0;
const common_1 = require("@nestjs/common");
const formula_functions_service_1 = require("./formula-functions.service");
let FormulaParserService = FormulaParserService_1 = class FormulaParserService {
    formulaFunctions;
    logger = new common_1.Logger(FormulaParserService_1.name);
    constructor(formulaFunctions) {
        this.formulaFunctions = formulaFunctions;
    }
    cellMapping = {
        C1: 'capacity',
        C2: 'floors',
        C3: 'buildingType',
        C4: 'average_floor_height',
        C5: 'pit_depth',
        C6: 'speed',
        C7: 'mechanicalCategory',
    };
    async evaluateFormulaWithMappings(formula, variableMappings, userInputs, categoryData, calculatedValues, lookupTablesData) {
        try {
            this.logger.debug(`Evaluating formula: ${formula}`);
            this.logger.debug(`Variable mappings: ${JSON.stringify(variableMappings)}`);
            const context = {};
            for (const [varName, mapping] of Object.entries(variableMappings)) {
                let value;
                switch (mapping.source) {
                    case 'userInput':
                        value = userInputs[varName];
                        break;
                    case 'category':
                        if (mapping.sourceId && mapping.sourceField) {
                            const catRows = categoryData[mapping.sourceId];
                            if (catRows && catRows.length > 0) {
                                value = catRows[0][mapping.sourceField];
                            }
                        }
                        break;
                    case 'calculated':
                        value = calculatedValues[varName];
                        break;
                }
                context[varName] = value;
                this.logger.debug(`Variable ${varName} = ${value} (from ${mapping.source})`);
            }
            let processedFormula = this.replaceCustomFunctions(formula);
            processedFormula = this.replaceVariables(processedFormula, context);
            this.logger.debug(`Processed formula: ${processedFormula}`);
            const result = this.evaluateSimpleExpression(processedFormula, context, lookupTablesData);
            this.logger.debug(`Formula result: ${result}`);
            return result;
        }
        catch (error) {
            this.logger.error(`Formula evaluation error: ${error.message}`);
            throw new Error(`Failed to evaluate formula "${formula}": ${error.message}`);
        }
    }
    replaceCustomFunctions(formula) {
        let result = formula;
        const functions = [
            'if',
            'and',
            'or',
            'lookup',
            'contains',
            'concat',
            'replace',
            'roundup',
            'round',
            'floor',
            'ceil',
            'sum',
            'max',
            'min',
            'abs',
        ];
        for (const func of functions) {
            const regex = new RegExp(`\\b${func}\\s*\\(`, 'gi');
            result = result.replace(regex, `formulaFunctions.${func}(`);
        }
        return result;
    }
    replaceVariables(formula, context) {
        let result = formula;
        const sortedVars = Object.keys(context).sort((a, b) => b.length - a.length);
        for (const varName of sortedVars) {
            const value = context[varName];
            if (value !== undefined) {
                const regex = new RegExp(`\\b${varName}\\b`, 'g');
                const replacement = typeof value === 'string' ? `"${value}"` : String(value);
                result = result.replace(regex, replacement);
            }
        }
        return result;
    }
    evaluateSimpleExpression(expression, context, lookupTables) {
        try {
            const evalContext = {
                formulaFunctions: this.formulaFunctions,
                lookupTables: lookupTables,
                Math: Math,
                ...context,
            };
            const func = new Function('context', `
        const { formulaFunctions, lookupTables, Math } = context;
        return ${expression};
      `);
            return func(evalContext);
        }
        catch (error) {
            throw new Error(`Expression evaluation failed: ${error.message}`);
        }
    }
    parseAndEvaluate(formula, context, lookupTables) {
        try {
            this.logger.debug(`Parsing formula: ${formula}`);
            let processedFormula = this.replaceCellReferences(formula, context);
            processedFormula = this.replaceSheetReferences(processedFormula, lookupTables);
            processedFormula = this.replaceExcelFunctions(processedFormula);
            this.logger.debug(`Processed formula: ${processedFormula}`);
            const result = this.evaluateExpression(processedFormula, context);
            this.logger.debug(`Formula result: ${result}`);
            return result;
        }
        catch (error) {
            this.logger.error(`Formula parsing error: ${error.message}`);
            throw new Error(`Failed to parse formula "${formula}": ${error.message}`);
        }
    }
    replaceCellReferences(formula, context) {
        let result = formula;
        const sortedCells = Object.keys(this.cellMapping).sort((a, b) => b.length - a.length);
        for (const cellRef of sortedCells) {
            const variableName = this.cellMapping[cellRef];
            const value = context.get(variableName);
            if (value !== undefined) {
                const regex = new RegExp(`\\b${cellRef}\\b`, 'g');
                const replacement = typeof value === 'string' ? `"${value}"` : String(value);
                result = result.replace(regex, replacement);
            }
        }
        return result;
    }
    replaceSheetReferences(formula, lookupTables) {
        let result = formula;
        const sheetRangePattern = /['"]?([^'"!]+)['"]?!([A-Z]+\d+(?::[A-Z]+\d+)?)/g;
        result = result.replace(sheetRangePattern, (match, sheetName, range) => {
            const tableData = lookupTables.get(sheetName);
            if (tableData) {
                return `__LOOKUP_TABLE__${sheetName}__`;
            }
            else {
                this.logger.warn(`Sheet reference not found: ${sheetName} (will try to resolve later)`);
                return match;
            }
        });
        return result;
    }
    replaceExcelFunctions(formula) {
        let result = formula;
        const functions = [
            'HLOOKUP',
            'VLOOKUP',
            'IF',
            'AND',
            'OR',
            'ROUNDUP',
            'MIN',
            'MAX',
            'ABS',
            'ROUND',
            'CEILING',
            'FLOOR',
        ];
        for (const func of functions) {
            const regex = new RegExp(`\\b${func}\\s*\\(`, 'gi');
            result = result.replace(regex, `this.formulaFunctions.${func}(`);
        }
        return result;
    }
    evaluateExpression(expression, context) {
        try {
            const lookupTablePattern = /__LOOKUP_TABLE__([^_]+)__/g;
            const lookupTableRefs = [];
            expression = expression.replace(lookupTablePattern, (match, tableName) => {
                const index = lookupTableRefs.length;
                lookupTableRefs.push(tableName);
                return `lookupTables[${index}]`;
            });
            expression = expression.replace(/this\.formulaFunctions\./g, 'formulaFunctions.');
            const evalContext = {
                formulaFunctions: this.formulaFunctions,
                lookupTables: lookupTableRefs.map((name) => context.get(`__table__${name}`)),
                Math: Math,
            };
            const func = new Function('context', `
        const { formulaFunctions, lookupTables, Math } = context;
        return ${expression};
      `);
            return func(evalContext);
        }
        catch (error) {
            throw new Error(`Expression evaluation failed: ${error.message}`);
        }
    }
    extractCellReferences(formula) {
        const cellPattern = /\b([A-Z]+\d+)\b/g;
        const matches = formula.match(cellPattern) || [];
        return Array.from(new Set(matches));
    }
    parseRange(range) {
        const [startCell, endCell] = range.split(':');
        return {
            start: this.parseCellAddress(startCell),
            end: endCell ? this.parseCellAddress(endCell) : this.parseCellAddress(startCell),
        };
    }
    parseCellAddress(cell) {
        const match = cell.match(/^([A-Z]+)(\d+)$/);
        if (!match) {
            throw new Error(`Invalid cell address: ${cell}`);
        }
        const col = this.columnToIndex(match[1]);
        const row = parseInt(match[2], 10) - 1;
        return [row, col];
    }
    columnToIndex(column) {
        let index = 0;
        for (let i = 0; i < column.length; i++) {
            index = index * 26 + (column.charCodeAt(i) - 65 + 1);
        }
        return index - 1;
    }
};
exports.FormulaParserService = FormulaParserService;
exports.FormulaParserService = FormulaParserService = FormulaParserService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [formula_functions_service_1.FormulaFunctionsService])
], FormulaParserService);
//# sourceMappingURL=formula-parser.service.js.map