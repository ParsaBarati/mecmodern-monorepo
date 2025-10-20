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
const category_entity_1 = require("../entities/category.entity");
const category_row_entity_1 = require("../entities/category-row.entity");
let FormulaService = class FormulaService {
    formulaRepository;
    lookupTableRepository;
    categoryRepository;
    categoryRowRepository;
    constructor(formulaRepository, lookupTableRepository, categoryRepository, categoryRowRepository) {
        this.formulaRepository = formulaRepository;
        this.lookupTableRepository = lookupTableRepository;
        this.categoryRepository = categoryRepository;
        this.categoryRowRepository = categoryRowRepository;
    }
    async findAllFormulas() {
        return this.formulaRepository.find({
            order: {
                targetSection: 'ASC',
                priority: 'ASC',
                name: 'ASC',
            },
        });
    }
    async findFormulaById(id) {
        return this.formulaRepository.findOne({ where: { id } });
    }
    async findFormulasBySection(targetSection) {
        return this.formulaRepository.find({
            where: { targetSection, isActive: true },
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
    async deleteAllFormulas() {
        const result = await this.formulaRepository.delete({});
        return { count: result.affected || 0 };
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
    async getAvailableVariables() {
        const userInputs = [
            { name: 'buildingType', label: 'نوع کاربری ساختمان', type: 'string', description: 'مسکونی، اداری، تجاری، ...' },
            { name: 'floors', label: 'تعداد طبقات', type: 'number', description: 'تعداد طبقات ساختمان' },
            { name: 'stops', label: 'تعداد توقف', type: 'number', description: 'تعداد توقف آسانسور' },
            { name: 'capacity', label: 'ظرفیت', type: 'number', description: 'ظرفیت آسانسور (نفر)' },
            { name: 'speed', label: 'سرعت', type: 'number', description: 'سرعت آسانسور (متر بر ثانیه)' },
            { name: 'motorSystem', label: 'سیستم موتور', type: 'string', description: 'کششی یا هیدرولیک' },
            { name: 'motorRatio', label: 'نسبت موتور', type: 'string', description: '1:1 یا 2:1' },
            { name: 'doorType', label: 'نوع درب', type: 'string', description: 'اتوماتیک یا نیمه اتوماتیک' },
            { name: 'railModel', label: 'مدل ریل', type: 'string', description: 'مدل ریل انتخاب شده' },
            { name: 'railType', label: 'نوع ریل', type: 'string', description: 'نوع ریل انتخاب شده' },
            { name: 'railCountry', label: 'کشور سازنده ریل', type: 'string', description: 'کشور سازنده ریل' },
            { name: 'invoiceTypes', label: 'نوع فاکتور', type: 'array', description: 'موارد انتخاب شده برای فاکتور' },
        ];
        const categories = await this.categoryRepository.find({
            where: { isActive: true },
            order: { name: 'ASC' },
        });
        const categoriesWithFields = categories.map(cat => ({
            id: cat.id,
            name: cat.name,
            fields: cat.columns || [],
        }));
        const calculatedFields = [
            {
                name: 'floorHeight',
                label: 'ارتفاع میانگین طبقات (متر)',
                description: 'محاسبه شده بر اساس نوع کاربری ساختمان'
            },
            {
                name: 'pitDepth',
                label: 'طول چاله آسانسور (متر)',
                description: 'محاسبه شده بر اساس تعداد طبقات و ارتفاع طبقه'
            },
        ];
        return {
            userInputs,
            categories: categoriesWithFields,
            calculatedFields,
        };
    }
    getTargetSections() {
        return [
            {
                value: 'accessories',
                label: 'متعلقات نصب',
                description: 'نمایش در جدول متعلقات نصب آسانسور'
            },
            {
                value: 'building_info',
                label: 'اطلاعات ساختمان',
                description: 'اطلاعات محاسبه شده ساختمان (ارتفاع طبقات، عمق چاله)'
            },
            {
                value: 'motor_selection',
                label: 'انتخاب موتور',
                description: 'کمک به انتخاب موتور مناسب'
            },
            {
                value: 'pricing',
                label: 'قیمت‌گذاری',
                description: 'محاسبات مربوط به قیمت'
            },
            {
                value: 'validation',
                label: 'اعتبارسنجی',
                description: 'بررسی صحت ورودی‌های کاربر'
            },
        ];
    }
    getCalculationTypes() {
        return [
            {
                value: 'arithmetic',
                label: 'محاسبات ریاضی',
                examples: ['(floors - 1) * floorHeight + 6', 'capacity * 1.2', 'railQuantity * railUnitPrice']
            },
            {
                value: 'conditional',
                label: 'شرطی',
                examples: ['if(capacity >= 16, "T5T16", "T5T9")', 'capacity > 10 ? "بزرگ" : "کوچک"']
            },
            {
                value: 'lookup',
                label: 'جستجو در جدول',
                examples: ['lookup(buildingType, buildingTypeToFloorHeight)', 'lookup(railName, railPriceTable, "unitPrice")']
            },
            {
                value: 'aggregate',
                label: 'تجمیعی',
                examples: ['sum(part1Price, part2Price, part3Price)', 'max(value1, value2)', 'min(value1, value2)']
            },
            {
                value: 'string',
                label: 'عملیات متنی',
                examples: ['concat("T5", "T9")', 'contains(railName, "T16")', 'replace(text, "old", "new")']
            },
            {
                value: 'rounding',
                label: 'گرد کردن',
                examples: ['roundup(value, 0.1)', 'round(value)', 'floor(value)', 'ceil(value)']
            },
        ];
    }
};
exports.FormulaService = FormulaService;
exports.FormulaService = FormulaService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(formula_entity_1.Formula)),
    __param(1, (0, typeorm_1.InjectRepository)(lookup_table_entity_1.LookupTable)),
    __param(2, (0, typeorm_1.InjectRepository)(category_entity_1.Category)),
    __param(3, (0, typeorm_1.InjectRepository)(category_row_entity_1.CategoryRow)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository])
], FormulaService);
//# sourceMappingURL=formula.service.js.map