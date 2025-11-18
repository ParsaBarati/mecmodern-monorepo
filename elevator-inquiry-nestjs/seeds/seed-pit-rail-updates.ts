/**
 * Seed script to update pit depth and rail-related formulas/components.
 * Run with: npx ts-node seeds/seed-pit-rail-updates.ts
 */

import { DataSource } from 'typeorm';
import { DatabaseConfig } from '../src/config/database.config';
import { Formula } from '../src/entities/formula.entity';
import { Component } from '../src/entities/component.entity';

type FormulaInput = Pick<
  Formula,
  'name' | 'formula' | 'description' | 'targetSection' | 'targetField' | 'variableMappings' | 'calculationType' | 'isActive' | 'priority'
>;

type ComponentInput = Pick<
  Component,
  'name' | 'label' | 'unit' | 'description' | 'sourceType' | 'sourceConfig' | 'usageType' | 'displaySection' | 'displayFormat' | 'isActive' | 'priority'
>;

async function seedPitRailUpdates() {
  console.log('🌱 Starting seed for pit depth and rail updates...');

  const dataSource = new DataSource(DatabaseConfig as any);
  await dataSource.initialize();

  const formulaRepo = dataSource.getRepository(Formula);
  const componentRepo = dataSource.getRepository(Component);

  try {
    const ensureFormula = async (criteria: Partial<Formula>, payload: FormulaInput) => {
      let formula = await formulaRepo.findOne({ where: criteria });
      const action = formula ? 'updated' : 'created';

      if (!formula) {
        formula = formulaRepo.create(payload as Formula);
      } else {
        Object.assign(formula, payload);
      }

      await formulaRepo.save(formula);
      console.log(`✅ Formula ${action}: ${payload.name} (ID: ${formula.id})`);
      return formula;
    };

    const ensureComponent = async (criteria: Partial<Component>, payload: ComponentInput) => {
      let component = await componentRepo.findOne({ where: criteria });
      const action = component ? 'updated' : 'created';

      if (!component) {
        component = componentRepo.create(payload as Component);
      } else {
        Object.assign(component, payload);
      }

      await componentRepo.save(component);
      console.log(`✅ Component ${action}: ${payload.name} (ID: ${component.id})`);
      return component;
    };

    // ----- Pit depth formulas -----
    console.log('\n📐 Upserting pit depth formulas...');

    const pitDepthFormula = await ensureFormula(
      { targetField: 'pitDepth' },
      {
        name: 'طول چاله آسانسور با موتورخانه',
        formula: 'if(hasCustomHeights, 2.4 + totalCustomHeights, 6 + ((stops - 1) * floorHeight))',
        description: 'محاسبه طول چاله آسانسور در حالت دارای موتورخانه با در نظر گرفتن ارتفاع‌های سفارشی',
        targetSection: 'building_info',
        targetField: 'pitDepth',
        variableMappings: {
          hasCustomHeights: {
            source: 'calculated',
            sourceField: 'hasCustomHeights',
            description: 'آیا ارتفاع طبقات توسط کاربر تغییر داده شده است؟',
          },
          totalCustomHeights: {
            source: 'calculated',
            sourceField: 'totalCustomHeights',
            description: 'جمع ارتفاع‌های سفارشی وارد شده توسط کاربر',
          },
          stops: {
            source: 'userInput',
            description: 'تعداد توقف آسانسور از فرم کاربر',
          },
          floorHeight: {
            source: 'calculated',
            sourceField: 'floorHeight',
            description: 'ارتفاع میانگین طبقات محاسبه شده',
          },
        },
        calculationType: 'arithmetic',
        isActive: true,
        priority: 2,
      },
    );

    const pitDepthNoMachineFormula = await ensureFormula(
      { targetField: 'pitDepthNoMachineRoom' },
      {
        name: 'طول چاله آسانسور بدون موتورخانه',
        formula: 'if(hasCustomHeights, 1.4 + totalCustomHeights, 5 + ((stops - 1) * floorHeight))',
        description: 'محاسبه طول چاله آسانسور در حالت بدون موتورخانه با در نظر گرفتن ارتفاع‌های سفارشی',
        targetSection: 'building_info',
        targetField: 'pitDepthNoMachineRoom',
        variableMappings: {
          hasCustomHeights: {
            source: 'calculated',
            sourceField: 'hasCustomHeights',
            description: 'آیا ارتفاع طبقات توسط کاربر تغییر داده شده است؟',
          },
          totalCustomHeights: {
            source: 'calculated',
            sourceField: 'totalCustomHeights',
            description: 'جمع ارتفاع‌های سفارشی وارد شده توسط کاربر',
          },
          stops: {
            source: 'userInput',
            description: 'تعداد توقف آسانسور از فرم کاربر',
          },
          floorHeight: {
            source: 'calculated',
            sourceField: 'floorHeight',
            description: 'ارتفاع میانگین طبقات محاسبه شده',
          },
        },
        calculationType: 'arithmetic',
        isActive: true,
        priority: 3,
      },
    );

    // ----- Rail quantity formula -----
    console.log('\n📐 Upserting rail quantity formula...');

    const railQuantityFormula = await ensureFormula(
      { targetField: 'railQuantity' },
      {
        name: 'تعداد ریل آسانسور',
        formula: "if(pitDepth > 0, ceil((pitDepth / 5) * 2), 0)",
        description: 'محاسبه تعداد ریل مورد نیاز بر اساس طول چاله (گرد به بالا)',
        targetSection: 'summary',
        targetField: 'railQuantity',
        variableMappings: {
          pitDepth: {
            source: 'calculated',
            sourceField: 'pitDepth',
            description: 'طول چاله آسانسور محاسبه شده',
          },
        },
        calculationType: 'arithmetic',
        isActive: true,
        priority: 4,
      },
    );

    // ----- Accessory formulas -----
    console.log('\n🧮 Upserting accessory quantity formulas...');

    const accessoryFormulas = [
      {
        targetField: 'cabinBracketQuantity',
        name: 'تعداد براکت کابین',
        formula: "if(railQuantity > 0, ceil(4 + (3 * railQuantity)), 0)",
        description: 'تعداد براکت کابین بر اساس تعداد ریل',
      },
      {
        targetField: 'counterweightBracketQuantity',
        name: 'تعداد براکت وزنه',
        formula: "if(railQuantity > 0, ceil(4 + (3 * railQuantity)), 0)",
        description: 'تعداد براکت وزنه بر اساس تعداد ریل',
      },
      {
        targetField: 'cabinBracketShimQuantity',
        name: 'تعداد لقمه براکت کابین',
        formula: "if(railQuantity > 0, ceil(2 * (4 + (3 * railQuantity))), 0)",
        description: 'تعداد لقمه مورد نیاز برای براکت کابین',
      },
      {
        targetField: 'counterweightBracketShimQuantity',
        name: 'تعداد لقمه براکت وزنه',
        formula: "if(railQuantity > 0, ceil(2 * (4 + (3 * railQuantity))), 0)",
        description: 'تعداد لقمه مورد نیاز برای براکت وزنه',
      },
      {
        targetField: 'cabinBracketBackplateQuantity',
        name: 'تعداد پشت بند براکت کابین',
        formula: "if(railQuantity > 0, ceil(railQuantity), 0)",
        description: 'تعداد پشت‌بند مورد نیاز برای براکت کابین',
      },
      {
        targetField: 'counterweightBracketBackplateQuantity',
        name: 'تعداد پشت بند براکت وزنه',
        formula: "if(railQuantity > 0, ceil(railQuantity), 0)",
        description: 'تعداد پشت‌بند مورد نیاز برای براکت وزنه',
      },
      {
        targetField: 'boltSize8Quantity',
        name: 'تعداد پیچ نمره ۸',
        formula: "if(and(railQuantity > 0, or(railType == 'T5T9', railType == 'T5T16')), ceil(max(0, 16 * (1 - (2 / railQuantity)))), 0)",
        description: 'تعداد پیچ نمره ۸ برای ریل‌های T5T9 یا T5T16',
      },
      {
        targetField: 'boltSize10Quantity',
        name: 'تعداد پیچ نمره ۱۰',
        formula: "if(and(railQuantity > 0, or(railType == 'T5T9', railType == 'T5T16')), ceil(2 * (4 + (3 * railQuantity))), 0)",
        description: 'تعداد پیچ نمره ۱۰ برای ریل‌های T5T9 یا T5T16',
      },
      {
        targetField: 'boltSize12Quantity',
        name: 'تعداد پیچ نمره ۱۲',
        formula: "if(railQuantity > 0, if(or(railType == 'T5T9', railType == 'T5T16'), ceil(max(0, 2 * (16 * (1 - (2 / railQuantity))))), if(railType == 'T9T16', ceil(max(0, (2 * (4 + (3 * railQuantity))) + (32 * (1 - (2 / railQuantity))))), 0)), 0)",
        description: 'تعداد پیچ نمره ۱۲ بر اساس نوع ریل انتخاب شده',
      },
    ];

    const accessoryFormulasByField: Record<string, Formula> = {};

    for (const [index, config] of accessoryFormulas.entries()) {
      const formula = await ensureFormula(
        { targetField: config.targetField },
        {
          name: config.name,
          formula: config.formula,
          description: config.description,
          targetSection: 'accessories',
          targetField: config.targetField,
          variableMappings: {
            railQuantity: {
              source: 'calculated',
              sourceField: 'railQuantity',
              description: 'تعداد ریل محاسبه شده',
            },
            ...(config.formula.includes('railType')
              ? {
                  railType: {
                    source: 'userInput',
                    description: 'نوع ریل انتخاب شده توسط کاربر',
                  },
                }
              : {}),
          },
          calculationType: 'arithmetic',
          isActive: true,
          priority: 5 + index,
        },
      );
      accessoryFormulasByField[config.targetField] = formula;
    }

    // ----- Components -----
    console.log('\n🧩 Upserting components...');

    await ensureComponent(
      { name: 'pitDepth' },
      {
        name: 'pitDepth',
        label: 'طول چاله آسانسور با موتورخانه',
        unit: 'متر',
        description: 'عمق چاله مورد نیاز برای حالت دارای موتورخانه',
        sourceType: 'formula',
        sourceConfig: { formulaId: pitDepthFormula.id },
        usageType: 'both',
        displaySection: 'building_info',
        displayFormat: 'طول چاله با موتورخانه: {value} {unit}',
        isActive: true,
        priority: 2,
      },
    );

    await ensureComponent(
      { name: 'pitDepthNoMachineRoom' },
      {
        name: 'pitDepthNoMachineRoom',
        label: 'طول چاله آسانسور بدون موتورخانه',
        unit: 'متر',
        description: 'عمق چاله مورد نیاز برای حالت بدون موتورخانه',
        sourceType: 'formula',
        sourceConfig: { formulaId: pitDepthNoMachineFormula.id },
        usageType: 'both',
        displaySection: 'building_info',
        displayFormat: 'طول چاله بدون موتورخانه: {value} {unit}',
        isActive: true,
        priority: 3,
      },
    );

    await ensureComponent(
      { name: 'railQuantity' },
      {
        name: 'railQuantity',
        label: 'تعداد ریل',
        unit: 'عدد',
        description: 'تعداد ریل مورد نیاز بر اساس طول چاله',
        sourceType: 'formula',
        sourceConfig: { formulaId: railQuantityFormula.id },
        usageType: 'both',
        displaySection: 'summary',
        displayFormat: 'تعداد ریل: {value} {unit}',
        isActive: true,
        priority: 4,
      },
    );

    const accessoryComponentConfig: Array<{ name: string; label: string; description: string; unit?: string }> = [
      { name: 'cabinBracketQuantity', label: 'تعداد براکت کابین', description: 'براکت‌های مورد نیاز بر اساس تعداد ریل', unit: 'عدد' },
      { name: 'counterweightBracketQuantity', label: 'تعداد براکت وزنه', description: 'براکت‌های وزنه بر اساس تعداد ریل', unit: 'عدد' },
      { name: 'cabinBracketShimQuantity', label: 'تعداد لقمه براکت کابین', description: 'لقمه مورد نیاز براکت کابین', unit: 'عدد' },
      { name: 'counterweightBracketShimQuantity', label: 'تعداد لقمه براکت وزنه', description: 'لقمه مورد نیاز براکت وزنه', unit: 'عدد' },
      { name: 'cabinBracketBackplateQuantity', label: 'تعداد پشت‌بند براکت کابین', description: 'پشت‌بندهای مورد نیاز براکت کابین', unit: 'عدد' },
      { name: 'counterweightBracketBackplateQuantity', label: 'تعداد پشت‌بند براکت وزنه', description: 'پشت‌بندهای مورد نیاز براکت وزنه', unit: 'عدد' },
      { name: 'boltSize8Quantity', label: 'تعداد پیچ نمره ۸', description: 'پیچ نمره ۸ مورد نیاز بر اساس نوع ریل', unit: 'عدد' },
      { name: 'boltSize10Quantity', label: 'تعداد پیچ نمره ۱۰', description: 'پیچ نمره ۱۰ مورد نیاز بر اساس نوع ریل', unit: 'عدد' },
      { name: 'boltSize12Quantity', label: 'تعداد پیچ نمره ۱۲', description: 'پیچ نمره ۱۲ مورد نیاز بر اساس نوع ریل', unit: 'عدد' },
    ];

    for (const [index, item] of accessoryComponentConfig.entries()) {
      const formula = accessoryFormulasByField[item.name];
      if (!formula) {
        console.warn(`⚠️  Formula not found for component ${item.name}, skipping component creation.`);
        continue;
      }

      await ensureComponent(
        { name: item.name },
        {
          name: item.name,
          label: item.label,
          unit: item.unit || 'عدد',
          description: item.description,
          sourceType: 'formula',
          sourceConfig: { formulaId: formula.id },
          usageType: 'both',
          displaySection: 'accessories',
          displayFormat: '{value} {unit}',
          isActive: true,
          priority: 6 + index,
        },
      );
    }

    console.log('\n✅ Pit depth and rail formulas/components updated successfully.');
  } catch (error) {
    console.error('❌ Error during seeding:', error);
    throw error;
  } finally {
    await dataSource.destroy();
    console.log('🔌 Connection closed.');
  }
}

seedPitRailUpdates()
  .then(() => {
    console.log('\n🎉 Seed execution completed.');
    process.exit(0);
  })
  .catch((error) => {
    console.error('❌ Seed execution failed:', error);
    process.exit(1);
  });


