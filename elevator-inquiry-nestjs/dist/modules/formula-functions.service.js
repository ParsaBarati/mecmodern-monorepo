"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var FormulaFunctionsService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.FormulaFunctionsService = void 0;
const common_1 = require("@nestjs/common");
let FormulaFunctionsService = FormulaFunctionsService_1 = class FormulaFunctionsService {
    logger = new common_1.Logger(FormulaFunctionsService_1.name);
    HLOOKUP(lookupValue, tableArray, rowIndex, rangeLookup = false) {
        try {
            if (!Array.isArray(tableArray) || tableArray.length === 0) {
                throw new Error('Invalid table array for HLOOKUP');
            }
            if (rowIndex < 1 || rowIndex > tableArray.length) {
                throw new Error(`Row index ${rowIndex} out of range for HLOOKUP (table has ${tableArray.length} rows)`);
            }
            const firstRow = tableArray[0];
            let columnIndex = -1;
            if (rangeLookup) {
                for (let i = firstRow.length - 1; i >= 0; i--) {
                    if (firstRow[i] <= lookupValue) {
                        columnIndex = i;
                        break;
                    }
                }
            }
            else {
                columnIndex = firstRow.findIndex((cell) => cell === lookupValue);
            }
            if (columnIndex === -1) {
                throw new Error(`Value "${lookupValue}" not found in HLOOKUP`);
            }
            const resultRow = tableArray[rowIndex - 1];
            return resultRow[columnIndex];
        }
        catch (error) {
            this.logger.error(`HLOOKUP error: ${error.message}`);
            throw error;
        }
    }
    VLOOKUP(lookupValue, tableArray, colIndex, rangeLookup = false) {
        try {
            if (!Array.isArray(tableArray) || tableArray.length === 0) {
                throw new Error('Invalid table array for VLOOKUP');
            }
            const maxCols = Math.max(...tableArray.map((row) => row.length));
            if (colIndex < 1 || colIndex > maxCols) {
                throw new Error(`Column index ${colIndex} out of range for VLOOKUP (table has ${maxCols} columns)`);
            }
            let rowIndex = -1;
            if (rangeLookup) {
                for (let i = tableArray.length - 1; i >= 0; i--) {
                    if (tableArray[i][0] <= lookupValue) {
                        rowIndex = i;
                        break;
                    }
                }
            }
            else {
                rowIndex = tableArray.findIndex((row) => row[0] === lookupValue);
            }
            if (rowIndex === -1) {
                throw new Error(`Value "${lookupValue}" not found in VLOOKUP`);
            }
            return tableArray[rowIndex][colIndex - 1];
        }
        catch (error) {
            this.logger.error(`VLOOKUP error: ${error.message}`);
            throw error;
        }
    }
    IF(condition, valueIfTrue, valueIfFalse) {
        return condition ? valueIfTrue : valueIfFalse;
    }
    AND(...conditions) {
        return conditions.every((c) => c);
    }
    OR(...conditions) {
        return conditions.some((c) => c);
    }
    ROUNDUP(number, numDigits) {
        const multiplier = Math.pow(10, numDigits);
        return Math.ceil(number * multiplier) / multiplier;
    }
    MIN(a, b) {
        return Math.min(a, b);
    }
    MAX(a, b) {
        return Math.max(a, b);
    }
    ABS(number) {
        return Math.abs(number);
    }
    ROUND(number, numDigits) {
        const multiplier = Math.pow(10, numDigits);
        return Math.round(number * multiplier) / multiplier;
    }
    CEILING(number, significance) {
        return Math.ceil(number / significance) * significance;
    }
    FLOOR(number, significance) {
        return Math.floor(number / significance) * significance;
    }
};
exports.FormulaFunctionsService = FormulaFunctionsService;
exports.FormulaFunctionsService = FormulaFunctionsService = FormulaFunctionsService_1 = __decorate([
    (0, common_1.Injectable)()
], FormulaFunctionsService);
//# sourceMappingURL=formula-functions.service.js.map