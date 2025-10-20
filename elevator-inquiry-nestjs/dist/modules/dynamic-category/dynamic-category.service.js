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
exports.DynamicCategoryService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const category_entity_1 = require("../../entities/category.entity");
const category_row_entity_1 = require("../../entities/category-row.entity");
const ExcelJS = require("exceljs");
let DynamicCategoryService = class DynamicCategoryService {
    categoryRepository;
    rowRepository;
    constructor(categoryRepository, rowRepository) {
        this.categoryRepository = categoryRepository;
        this.rowRepository = rowRepository;
    }
    async findAllCategories() {
        return this.categoryRepository.find();
    }
    async findCategoryById(id) {
        const category = await this.categoryRepository.findOne({ where: { id } });
        if (!category) {
            throw new common_1.NotFoundException(`Category with ID ${id} not found`);
        }
        return category;
    }
    async findCategoryByName(name) {
        return this.categoryRepository.findOne({ where: { name } });
    }
    async findCategoryByDisplaySection(section) {
        return this.categoryRepository.findOne({ where: { displaySection: section } });
    }
    async createCategory(categoryData) {
        const category = this.categoryRepository.create(categoryData);
        return this.categoryRepository.save(category);
    }
    async updateCategory(id, categoryData) {
        await this.findCategoryById(id);
        await this.categoryRepository.update(id, categoryData);
        return this.findCategoryById(id);
    }
    async deleteCategory(id) {
        await this.findCategoryById(id);
        await this.categoryRepository.delete(id);
    }
    async findRowsByCategory(categoryId) {
        return this.rowRepository.find({ where: { categoryId } });
    }
    async createRow(categoryId, rowData) {
        const row = this.rowRepository.create({
            categoryId,
            data: rowData,
        });
        return this.rowRepository.save(row);
    }
    async exportToExcel(categoryId) {
        const category = await this.findCategoryById(categoryId);
        const rows = await this.findRowsByCategory(categoryId);
        const workbook = new ExcelJS.Workbook();
        const worksheet = workbook.addWorksheet(category.name);
        if (category.columns) {
            worksheet.addRow(category.columns.map(col => col.name));
        }
        rows.forEach(row => {
            const rowData = category.columns?.map(col => row.data[col.name] || '') || [];
            worksheet.addRow(rowData);
        });
        return workbook;
    }
    async importFromExcel(categoryId, fileBuffer, replaceAll = true) {
        const category = await this.findCategoryById(categoryId);
        const workbook = new ExcelJS.Workbook();
        await workbook.xlsx.load(fileBuffer);
        const worksheet = workbook.worksheets[0];
        let importedCount = 0;
        if (replaceAll) {
            await this.rowRepository.delete({ categoryId });
        }
        const promises = [];
        worksheet.eachRow({ includeEmpty: false }, (row, rowNumber) => {
            if (rowNumber === 1)
                return;
            const rowData = {};
            if (category.columns) {
                category.columns.forEach((col, index) => {
                    const cell = row.getCell(index + 1);
                    let cellValue = cell.value;
                    if (cellValue && typeof cellValue === 'object') {
                        if ('result' in cellValue) {
                            cellValue = cellValue.result;
                        }
                        else if ('text' in cellValue) {
                            cellValue = cellValue.text;
                        }
                        else if (cellValue instanceof Date) {
                            cellValue = cellValue.toISOString();
                        }
                        else {
                            cellValue = String(cellValue);
                        }
                    }
                    if (col.type === 'number') {
                        if (cellValue === null || cellValue === undefined || cellValue === '') {
                            rowData[col.name] = null;
                        }
                        else {
                            const parsed = parseFloat(String(cellValue));
                            rowData[col.name] = isNaN(parsed) ? null : parsed;
                        }
                    }
                    else if (col.type === 'boolean') {
                        rowData[col.name] = cellValue === true || cellValue === 'true' || cellValue === 1 || String(cellValue).toLowerCase() === 'yes';
                    }
                    else {
                        if (cellValue === null || cellValue === undefined) {
                            rowData[col.name] = '';
                        }
                        else {
                            rowData[col.name] = String(cellValue).trim();
                        }
                    }
                });
            }
            promises.push(this.createRow(categoryId, rowData));
            importedCount++;
        });
        await Promise.all(promises);
        return importedCount;
    }
    async clearCategoryRows(categoryId) {
        await this.rowRepository.delete({ categoryId });
    }
    async updateRow(rowId, rowData) {
        await this.rowRepository.update(rowId, { data: rowData });
        const updatedRow = await this.rowRepository.findOne({ where: { id: rowId } });
        if (!updatedRow) {
            throw new common_1.NotFoundException(`Row with ID ${rowId} not found`);
        }
        return updatedRow;
    }
    async deleteRow(rowId) {
        await this.rowRepository.delete(rowId);
    }
    async deleteAllRowsByCategory(categoryId) {
        await this.rowRepository.delete({ categoryId });
    }
};
exports.DynamicCategoryService = DynamicCategoryService;
exports.DynamicCategoryService = DynamicCategoryService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(category_entity_1.Category)),
    __param(1, (0, typeorm_1.InjectRepository)(category_row_entity_1.CategoryRow)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository])
], DynamicCategoryService);
//# sourceMappingURL=dynamic-category.service.js.map