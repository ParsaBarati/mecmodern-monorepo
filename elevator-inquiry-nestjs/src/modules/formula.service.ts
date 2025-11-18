import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Formula } from '../entities/formula.entity';
import { LookupTable } from '../entities/lookup-table.entity';
import { Category } from '../entities/category.entity';
import { CategoryRow } from '../entities/category-row.entity';
import { Component } from '../entities/component.entity';

@Injectable()
export class FormulaService {
  constructor(
    @InjectRepository(Formula)
    private readonly formulaRepository: Repository<Formula>,
    @InjectRepository(LookupTable)
    private readonly lookupTableRepository: Repository<LookupTable>,
    @InjectRepository(Category)
    private readonly categoryRepository: Repository<Category>,
    @InjectRepository(CategoryRow)
    private readonly categoryRowRepository: Repository<CategoryRow>,
    @InjectRepository(Component)
    private readonly componentRepo: Repository<Component>,
  ) {}

  // ========== CRUD Operations for Formulas ==========

  async findAllFormulas(): Promise<Formula[]> {
    return this.formulaRepository.find({
      order: {
        targetSection: 'ASC',
        priority: 'ASC',
        name: 'ASC',
      },
    });
  }

  async findFormulaById(id: number): Promise<Formula | null> {
    return this.formulaRepository.findOne({ where: { id } });
  }

  async findFormulasBySection(targetSection: string): Promise<Formula[]> {
    return this.formulaRepository.find({
      where: { targetSection, isActive: true },
      order: { priority: 'ASC', name: 'ASC' },
    });
  }

  async createFormula(formulaData: Partial<Formula>): Promise<Formula> {
    const formula = this.formulaRepository.create(formulaData);
    return this.formulaRepository.save(formula);
  }

  async updateFormula(id: number, formulaData: Partial<Formula>): Promise<Formula | null> {
    await this.formulaRepository.update(id, formulaData);
    return this.findFormulaById(id);
  }

  async deleteFormula(id: number): Promise<void> {
    await this.formulaRepository.delete(id);
  }

  async deleteAllFormulas(): Promise<{ count: number }> {
    const result = await this.formulaRepository.delete({});
    return { count: result.affected || 0 };
  }

  // ========== CRUD Operations for Lookup Tables ==========

  async findAllLookupTables(): Promise<LookupTable[]> {
    return this.lookupTableRepository.find({
      order: { name: 'ASC' },
    });
  }

  async findLookupTableById(id: number): Promise<LookupTable | null> {
    return this.lookupTableRepository.findOne({ where: { id } });
  }

  async findLookupTableByName(name: string): Promise<LookupTable | null> {
    return this.lookupTableRepository.findOne({ where: { name, isActive: true } });
  }

  async createLookupTable(tableData: Partial<LookupTable>): Promise<LookupTable> {
    const table = this.lookupTableRepository.create(tableData);
    return this.lookupTableRepository.save(table);
  }

  async updateLookupTable(id: number, tableData: Partial<LookupTable>): Promise<LookupTable | null> {
    await this.lookupTableRepository.update(id, tableData);
    return this.findLookupTableById(id);
  }

  async deleteLookupTable(id: number): Promise<void> {
    await this.lookupTableRepository.delete(id);
  }

  // ========== Get Available Variables ==========

  /**
   * Get all available variables that can be used in formulas
   * This includes:
   * - User input fields (from form)
   * - Category fields (from all categories)
   * - Calculated fields (ارتفاع میانگین طبقات, طول چاله آسانسور)
   */
  async getAvailableVariables(): Promise<{
    userInputs: Array<{ name: string; label: string; type: string; description: string }>;
    categories: Array<{
      id: number;
      name: string;
      fields: Array<{ name: string; type: string }>;
    }>;
    calculatedFields: Array<{ name: string; label: string; description: string }>;
  }> {
    // User input fields from the form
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

    // Get all categories with their columns
    const categories = await this.categoryRepository.find({
      where: { isActive: true },
      order: { name: 'ASC' },
    });

    const categoriesWithFields = categories.map(cat => ({
      id: cat.id,
      name: cat.name,
      fields: cat.columns || [],
    }));

    // Get calculated fields from components with sourceType = 'formula'
    // This way we get the actual Persian labels from the database
    const formulaComponents = await this.componentRepo.find({
      where: { 
        sourceType: 'formula',
        isActive: true 
      },
      order: { priority: 'ASC' }
    });

    const calculatedFields = formulaComponents.map(comp => ({
      name: comp.name,
      label: comp.label,
      description: comp.description || ''
    }));

    // Also include static fields that might be used before being defined as components
    const staticFields = [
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
      { 
        name: 'pitDepthNoMachineRoom', 
        label: 'طول چاله بدون موتورخانه (متر)', 
        description: 'محاسبه شده بر اساس تعداد توقف در حالت بدون موتورخانه' 
      },
      { 
        name: 'totalCustomHeights', 
        label: 'مجموع ارتفاع طبقات سفارشی', 
        description: 'جمع ارتفاع‌ طبقات وارد شده توسط کاربر (متر)' 
      },
      { 
        name: 'hasCustomHeights', 
        label: 'آیا ارتفاع طبقات تغییر کرده است؟', 
        description: 'اگر کاربر ارتفاع طبقات را تغییر دهد مقدار true می‌شود' 
      },
      { 
        name: 'customHeightsCount', 
        label: 'تعداد ارتفاع‌های سفارشی', 
        description: 'تعداد طبقات دارای ارتفاع ثبت‌شده توسط کاربر' 
      },
    ];

    // Merge and deduplicate (prefer component data over static)
    const allCalculatedFields = [...calculatedFields];
    staticFields.forEach(staticField => {
      if (!allCalculatedFields.find(f => f.name === staticField.name)) {
        allCalculatedFields.push(staticField);
      }
    });

    return {
      userInputs,
      categories: categoriesWithFields,
      calculatedFields: allCalculatedFields,
    };
  }

  // ========== Get Target Sections ==========

  /**
   * Get available sections where formula results can be displayed
   */
  getTargetSections(): Array<{ value: string; label: string; description: string }> {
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

  // ========== Get Calculation Types ==========

  /**
   * Get available calculation types
   */
  getCalculationTypes(): Array<{ value: string; label: string; examples: string[] }> {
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
}
