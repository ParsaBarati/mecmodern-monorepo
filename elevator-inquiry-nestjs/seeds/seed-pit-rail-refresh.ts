/**
 * Seed script to refresh pit depth, rail, bracket, and bolt formulas/components.
 *
 * Run with:
 *   npx ts-node seeds/seed-pit-rail-refresh.ts
 */

import { DataSource, In } from 'typeorm';
import { DatabaseConfig } from '../src/config/database.config';
import { Formula } from '../src/entities/formula.entity';
import { Component } from '../src/entities/component.entity';

type FormulaInput = Pick<
  Formula,
  | 'name'
  | 'formula'
  | 'description'
  | 'targetSection'
  | 'targetField'
  | 'variableMappings'
  | 'calculationType'
  | 'isActive'
  | 'priority'
>;

type ComponentInput = Pick<
  Component,
  | 'name'
  | 'label'
  | 'unit'
  | 'description'
  | 'sourceType'
  | 'sourceConfig'
  | 'usageType'
  | 'displaySection'
  | 'displayFormat'
  | 'isActive'
  | 'priority'
>;

interface FormulaSeed {
  key: string;
  targetField: string;
  payload: FormulaInput;
}

interface ComponentSeed {
  name: string;
  formulaKey: string;
  payload: ComponentInput;
}

const formulaSeeds: FormulaSeed[] = [
  {
    key: 'pitDepth',
    targetField: 'pitDepth',
    payload: {
      name: 'طول چاله آسانسور با موتورخانه',
      formula:
        'if(hasCustomHeights, 2.4 + totalCustomHeights, 6 + ((floors - 1) * 3.6))',
      description:
        'محاسبه طول چاله آسانسور در حالت دارای موتورخانه. در صورت تغییر ارتفاع طبقات توسط کاربر از مجموع ارتفاع‌ها + ۲٫۴ استفاده می‌شود، در غیر این صورت از فرمول ۶ + [(تعداد طبقات - ۱) × ۳٫۶] استفاده می‌شود.',
      targetSection: 'building_info',
      targetField: 'pitDepth',
      variableMappings: {
        hasCustomHeights: {
          source: 'calculated',
          sourceField: 'hasCustomHeights',
          description: 'آیا ارتفاع طبقات توسط کاربر تغییر داده شده است؟'
        },
        totalCustomHeights: {
          source: 'calculated',
          sourceField: 'totalCustomHeights',
          description: 'مجموع ارتفاع طبقات وارد شده توسط کاربر'
        },
        floors: {
          source: 'userInput',
          description: 'تعداد طبقات ساختمان از ورودی کاربر'
        }
      },
      calculationType: 'arithmetic',
      isActive: true,
      priority: 2
    }
  },
  {
    key: 'pitDepthNoMachineRoom',
    targetField: 'pitDepthNoMachineRoom',
    payload: {
      name: 'طول چاله آسانسور بدون موتورخانه',
      formula:
        'if(hasCustomHeights, 1.4 + totalCustomHeights, 5 + ((floors - 1) * 3.6))',
      description:
        'محاسبه طول چاله آسانسور در حالت بدون موتورخانه. هنگام تغییر ارتفاع طبقات، از مجموع ارتفاع‌ها + ۱٫۴ استفاده می‌شود، در غیر این صورت از فرمول ۵ + [(تعداد طبقات - ۱) × ۳٫۶] استفاده می‌شود.',
      targetSection: 'building_info',
      targetField: 'pitDepthNoMachineRoom',
      variableMappings: {
        hasCustomHeights: {
          source: 'calculated',
          sourceField: 'hasCustomHeights',
          description: 'آیا ارتفاع طبقات توسط کاربر تغییر داده شده است؟'
        },
        totalCustomHeights: {
          source: 'calculated',
          sourceField: 'totalCustomHeights',
          description: 'مجموع ارتفاع طبقات وارد شده توسط کاربر'
        },
        floors: {
          source: 'userInput',
          description: 'تعداد طبقات ساختمان'
        }
      },
      calculationType: 'arithmetic',
      isActive: true,
      priority: 3
    }
  },
  {
    key: 'railQuantity',
    targetField: 'railQuantity',
    payload: {
      name: 'تعداد ریل',
      formula: 'if(pitDepth > 0, ceil((pitDepth / 5) * 2), 0)',
      description:
        'محاسبه تعداد ریل بر اساس طول چاله (۲ × (۵ ÷ طول چاله)) و گرد کردن به بالا.',
      targetSection: 'summary',
      targetField: 'railQuantity',
      variableMappings: {
        pitDepth: {
          source: 'calculated',
          sourceField: 'pitDepth',
          description: 'طول چاله آسانسور با موتورخانه'
        }
      },
      calculationType: 'arithmetic',
      isActive: true,
      priority: 4
    }
  },
  {
    key: 'cabinBracketQuantity',
    targetField: 'cabinBracketQuantity',
    payload: {
      name: 'تعداد براکت کابین',
      formula: 'if(railQuantity > 0, ceil(4 + (3 * railQuantity)), 0)',
      description: 'براکت‌های کابین بر اساس تعداد ریل (۴ + (۳ × تعداد ریل)).',
      targetSection: 'accessories',
      targetField: 'cabinBracketQuantity',
      variableMappings: {
        railQuantity: {
          source: 'calculated',
          sourceField: 'railQuantity',
          description: 'تعداد ریل محاسبه شده'
        }
      },
      calculationType: 'arithmetic',
      isActive: true,
      priority: 6
    }
  },
  {
    key: 'counterweightBracketQuantity',
    targetField: 'counterweightBracketQuantity',
    payload: {
      name: 'تعداد براکت وزنه',
      formula: 'if(railQuantity > 0, ceil(4 + (3 * railQuantity)), 0)',
      description: 'براکت‌های وزنه بر اساس تعداد ریل (۴ + (۳ × تعداد ریل)).',
      targetSection: 'accessories',
      targetField: 'counterweightBracketQuantity',
      variableMappings: {
        railQuantity: {
          source: 'calculated',
          sourceField: 'railQuantity',
          description: 'تعداد ریل محاسبه شده'
        }
      },
      calculationType: 'arithmetic',
      isActive: true,
      priority: 7
    }
  },
  {
    key: 'cabinBracketShimQuantity',
    targetField: 'cabinBracketShimQuantity',
    payload: {
      name: 'تعداد لقمه براکت کابین',
      formula: 'if(railQuantity > 0, ceil(2 * (4 + (3 * railQuantity))), 0)',
      description:
        'لقمه‌های مورد نیاز براکت کابین (۲ × [۴ + (۳ × تعداد ریل)]), گرد به بالا.',
      targetSection: 'accessories',
      targetField: 'cabinBracketShimQuantity',
      variableMappings: {
        railQuantity: {
          source: 'calculated',
          sourceField: 'railQuantity',
          description: 'تعداد ریل محاسبه شده'
        }
      },
      calculationType: 'arithmetic',
      isActive: true,
      priority: 8
    }
  },
  {
    key: 'counterweightBracketShimQuantity',
    targetField: 'counterweightBracketShimQuantity',
    payload: {
      name: 'تعداد لقمه براکت وزنه',
      formula: 'if(railQuantity > 0, ceil(2 * (4 + (3 * railQuantity))), 0)',
      description:
        'لقمه‌های مورد نیاز براکت وزنه (۲ × [۴ + (۳ × تعداد ریل)]), گرد به بالا.',
      targetSection: 'accessories',
      targetField: 'counterweightBracketShimQuantity',
      variableMappings: {
        railQuantity: {
          source: 'calculated',
          sourceField: 'railQuantity',
          description: 'تعداد ریل محاسبه شده'
        }
      },
      calculationType: 'arithmetic',
      isActive: true,
      priority: 9
    }
  },
  {
    key: 'cabinBracketBackplateQuantity',
    targetField: 'cabinBracketBackplateQuantity',
    payload: {
      name: 'تعداد پشت بند براکت کابین',
      formula: 'if(railQuantity > 0, ceil(railQuantity), 0)',
      description: 'پشت‌بندهای مورد نیاز براکت کابین (برابر با تعداد ریل).',
      targetSection: 'accessories',
      targetField: 'cabinBracketBackplateQuantity',
      variableMappings: {
        railQuantity: {
          source: 'calculated',
          sourceField: 'railQuantity',
          description: 'تعداد ریل محاسبه شده'
        }
      },
      calculationType: 'arithmetic',
      isActive: true,
      priority: 10
    }
  },
  {
    key: 'counterweightBracketBackplateQuantity',
    targetField: 'counterweightBracketBackplateQuantity',
    payload: {
      name: 'تعداد پشت بند براکت وزنه',
      formula: 'if(railQuantity > 0, ceil(railQuantity), 0)',
      description: 'پشت‌بندهای مورد نیاز براکت وزنه (برابر با تعداد ریل).',
      targetSection: 'accessories',
      targetField: 'counterweightBracketBackplateQuantity',
      variableMappings: {
        railQuantity: {
          source: 'calculated',
          sourceField: 'railQuantity',
          description: 'تعداد ریل محاسبه شده'
        }
      },
      calculationType: 'arithmetic',
      isActive: true,
      priority: 11
    }
  },
  {
    key: 'boltSize8Quantity',
    targetField: 'boltSize8Quantity',
    payload: {
      name: 'پیچ نمره ۸',
      formula:
        "if(and(railQuantity > 0, or(railType == 'T5T9', railType == 'T5T16')), ceil(max(0, 16 * ((railQuantity / 2) - 1))), 0)",
      description:
        'تعداد پیچ نمره ۸ برای ریل‌های T5T9 یا T5T16: ۱۶ × [(تعداد ریل ÷ ۲) - ۱]',
      targetSection: 'accessories',
      targetField: 'boltSize8Quantity',
      variableMappings: {
        railQuantity: {
          source: 'calculated',
          sourceField: 'railQuantity',
          description: 'تعداد ریل محاسبه شده'
        },
        railType: {
          source: 'userInput',
          description: 'نوع ریل انتخاب شده توسط کاربر'
        }
      },
      calculationType: 'arithmetic',
      isActive: true,
      priority: 12
    }
  },
  {
    key: 'boltSize10Quantity',
    targetField: 'boltSize10Quantity',
    payload: {
      name: 'پیچ نمره ۱۰',
      formula:
        "if(and(railQuantity > 0, or(railType == 'T5T9', railType == 'T5T16')), ceil(2 * (4 + (3 * railQuantity))), 0)",
      description:
        'تعداد پیچ نمره ۱۰ برای ریل‌های T5T9 یا T5T16 (۲ × [۴ + (۳ × تعداد ریل)]) گرد شده به بالا.',
      targetSection: 'accessories',
      targetField: 'boltSize10Quantity',
      variableMappings: {
        railQuantity: {
          source: 'calculated',
          sourceField: 'railQuantity',
          description: 'تعداد ریل محاسبه شده'
        },
        railType: {
          source: 'userInput',
          description: 'نوع ریل انتخاب شده'
        }
      },
      calculationType: 'arithmetic',
      isActive: true,
      priority: 13
    }
  },
  {
    key: 'boltSize12Quantity',
    targetField: 'boltSize12Quantity',
    payload: {
      name: 'پیچ نمره ۱۲',
      formula:
        "if(railQuantity > 0, if(or(railType == 'T5T9', railType == 'T5T16'), ceil(max(0, 2 * (16 * ((railQuantity / 2) - 1)))), if(railType == 'T9T16', ceil(max(0, (2 * (4 + (3 * railQuantity))) + (32 * ((railQuantity / 2) - 1)))), 0)), 0)",
      description:
        'تعداد پیچ نمره ۱۲ بر اساس نوع ریل. برای T5T9/T5T16: ۲ × [۱۶ × ((تعداد ریل ÷ ۲) - ۱)] و برای T9T16: [۲ × (۴ + (۳ × تعداد ریل))] + [۳۲ × ((تعداد ریل ÷ ۲) - ۱)]',
      targetSection: 'accessories',
      targetField: 'boltSize12Quantity',
      variableMappings: {
        railQuantity: {
          source: 'calculated',
          sourceField: 'railQuantity',
          description: 'تعداد ریل محاسبه شده'
        },
        railType: {
          source: 'userInput',
          description: 'نوع ریل انتخاب شده'
        }
      },
      calculationType: 'arithmetic',
      isActive: true,
      priority: 14
    }
  }
];

const componentSeeds: ComponentSeed[] = [
  {
    name: 'pitDepth',
    formulaKey: 'pitDepth',
    payload: {
      name: 'pitDepth',
      label: 'طول چاله آسانسور با موتورخانه',
      unit: 'متر',
      description: 'طول چاله مورد نیاز در حالت دارای موتورخانه.',
      sourceType: 'formula',
      sourceConfig: {},
      usageType: 'both',
      displaySection: 'building_info',
      displayFormat: 'طول چاله (با موتورخانه): {value} {unit}',
      isActive: true,
      priority: 2
    }
  },
  {
    name: 'pitDepthNoMachineRoom',
    formulaKey: 'pitDepthNoMachineRoom',
    payload: {
      name: 'pitDepthNoMachineRoom',
      label: 'طول چاله آسانسور بدون موتورخانه',
      unit: 'متر',
      description: 'طول چاله مورد نیاز در حالت بدون موتورخانه.',
      sourceType: 'formula',
      sourceConfig: {},
      usageType: 'both',
      displaySection: 'building_info',
      displayFormat: 'طول چاله (بدون موتورخانه): {value} {unit}',
      isActive: true,
      priority: 3
    }
  },
  {
    name: 'railQuantity',
    formulaKey: 'railQuantity',
    payload: {
      name: 'railQuantity',
      label: 'تعداد ریل',
      unit: 'عدد',
      description: 'تعداد ریل محاسبه شده بر اساس طول چاله.',
      sourceType: 'formula',
      sourceConfig: {},
      usageType: 'both',
      displaySection: 'summary',
      displayFormat: 'تعداد ریل: {value}',
      isActive: true,
      priority: 4
    }
  },
  {
    name: 'cabinBracketQuantity',
    formulaKey: 'cabinBracketQuantity',
    payload: {
      name: 'cabinBracketQuantity',
      label: 'تعداد براکت کابین',
      unit: 'عدد',
      description: 'تعداد براکت کابین محاسبه شده بر اساس تعداد ریل.',
      sourceType: 'formula',
      sourceConfig: {},
      usageType: 'both',
      displaySection: 'accessories',
      displayFormat: '{value} {unit}',
      isActive: true,
      priority: 6
    }
  },
  {
    name: 'counterweightBracketQuantity',
    formulaKey: 'counterweightBracketQuantity',
    payload: {
      name: 'counterweightBracketQuantity',
      label: 'تعداد براکت وزنه',
      unit: 'عدد',
      description: 'تعداد براکت وزنه محاسبه شده بر اساس تعداد ریل.',
      sourceType: 'formula',
      sourceConfig: {},
      usageType: 'both',
      displaySection: 'accessories',
      displayFormat: '{value} {unit}',
      isActive: true,
      priority: 7
    }
  },
  {
    name: 'cabinBracketShimQuantity',
    formulaKey: 'cabinBracketShimQuantity',
    payload: {
      name: 'cabinBracketShimQuantity',
      label: 'تعداد لقمه براکت کابین',
      unit: 'عدد',
      description: 'لقمه‌های مورد نیاز براکت کابین.',
      sourceType: 'formula',
      sourceConfig: {},
      usageType: 'both',
      displaySection: 'accessories',
      displayFormat: '{value} {unit}',
      isActive: true,
      priority: 8
    }
  },
  {
    name: 'counterweightBracketShimQuantity',
    formulaKey: 'counterweightBracketShimQuantity',
    payload: {
      name: 'counterweightBracketShimQuantity',
      label: 'تعداد لقمه براکت وزنه',
      unit: 'عدد',
      description: 'لقمه‌های مورد نیاز براکت وزنه.',
      sourceType: 'formula',
      sourceConfig: {},
      usageType: 'both',
      displaySection: 'accessories',
      displayFormat: '{value} {unit}',
      isActive: true,
      priority: 9
    }
  },
  {
    name: 'cabinBracketBackplateQuantity',
    formulaKey: 'cabinBracketBackplateQuantity',
    payload: {
      name: 'cabinBracketBackplateQuantity',
      label: 'تعداد پشت بند براکت کابین',
      unit: 'عدد',
      description: 'پشت‌بندهای مورد نیاز براکت کابین.',
      sourceType: 'formula',
      sourceConfig: {},
      usageType: 'both',
      displaySection: 'accessories',
      displayFormat: '{value} {unit}',
      isActive: true,
      priority: 10
    }
  },
  {
    name: 'counterweightBracketBackplateQuantity',
    formulaKey: 'counterweightBracketBackplateQuantity',
    payload: {
      name: 'counterweightBracketBackplateQuantity',
      label: 'تعداد پشت بند براکت وزنه',
      unit: 'عدد',
      description: 'پشت‌بندهای مورد نیاز براکت وزنه.',
      sourceType: 'formula',
      sourceConfig: {},
      usageType: 'both',
      displaySection: 'accessories',
      displayFormat: '{value} {unit}',
      isActive: true,
      priority: 11
    }
  },
  {
    name: 'boltSize8Quantity',
    formulaKey: 'boltSize8Quantity',
    payload: {
      name: 'boltSize8Quantity',
      label: 'پیچ نمره ۸',
      unit: 'عدد',
      description: 'پیچ‌های مورد نیاز نمره ۸ بر اساس نوع ریل.',
      sourceType: 'formula',
      sourceConfig: {},
      usageType: 'both',
      displaySection: 'accessories',
      displayFormat: '{value} {unit}',
      isActive: true,
      priority: 12
    }
  },
  {
    name: 'boltSize10Quantity',
    formulaKey: 'boltSize10Quantity',
    payload: {
      name: 'boltSize10Quantity',
      label: 'پیچ نمره ۱۰',
      unit: 'عدد',
      description: 'پیچ‌های مورد نیاز نمره ۱۰ بر اساس نوع ریل.',
      sourceType: 'formula',
      sourceConfig: {},
      usageType: 'both',
      displaySection: 'accessories',
      displayFormat: '{value} {unit}',
      isActive: true,
      priority: 13
    }
  },
  {
    name: 'boltSize12Quantity',
    formulaKey: 'boltSize12Quantity',
    payload: {
      name: 'boltSize12Quantity',
      label: 'پیچ نمره ۱۲',
      unit: 'عدد',
      description: 'پیچ‌های مورد نیاز نمره ۱۲ بر اساس نوع ریل انتخاب شده.',
      sourceType: 'formula',
      sourceConfig: {},
      usageType: 'both',
      displaySection: 'accessories',
      displayFormat: '{value} {unit}',
      isActive: true,
      priority: 14
    }
  }
];

async function seedPitRailRefresh() {
  console.log('🌱 Starting pit/rail formula refresh...');

  const dataSource = new DataSource(DatabaseConfig as any);
  await dataSource.initialize();

  const formulaRepo = dataSource.getRepository(Formula);
  const componentRepo = dataSource.getRepository(Component);

  const createdFormulaIds = new Map<string, number>();
  const createdComponentIds = new Map<string, number>();

  try {
    const ensureFormula = async (seed: FormulaSeed) => {
      let formula = await formulaRepo.findOne({
        where: { targetField: seed.targetField }
      });

      const action = formula ? 'updated' : 'created';

      if (!formula) {
        formula = formulaRepo.create(seed.payload as Formula);
      } else {
        Object.assign(formula, seed.payload);
      }

      await formulaRepo.save(formula);
      createdFormulaIds.set(seed.key, formula.id);
      console.log(`✅ Formula ${action}: ${seed.payload.name} (ID: ${formula.id})`);
    };

    for (const seed of formulaSeeds) {
      await ensureFormula(seed);
    }

    const ensureComponent = async (seed: ComponentSeed) => {
      const formulaId = createdFormulaIds.get(seed.formulaKey);
      if (!formulaId) {
        throw new Error(`Formula for key "${seed.formulaKey}" not found. Cannot link component ${seed.name}.`);
      }

      const payload: ComponentInput = {
        ...seed.payload,
        sourceConfig: { formulaId }
      };

      let component = await componentRepo.findOne({ where: { name: seed.name } });
      const action = component ? 'updated' : 'created';

      if (!component) {
        component = componentRepo.create(payload as Component);
      } else {
        Object.assign(component, payload);
      }

      await componentRepo.save(component);
      createdComponentIds.set(seed.name, component.id);
      console.log(`✅ Component ${action}: ${seed.payload.label} (ID: ${component.id})`);
    };

    for (const seed of componentSeeds) {
      await ensureComponent(seed);
    }

    // Remove any formulas that target the same fields but were not refreshed
    const targetFields = formulaSeeds.map((seed) => seed.targetField);
    const existingFormulas = await formulaRepo.find({ where: { targetField: In(targetFields) } });

    for (const formula of existingFormulas) {
      if (![...createdFormulaIds.values()].includes(formula.id)) {
        await formulaRepo.delete(formula.id);
        console.log(`🧹 Removed extra formula: ${formula.name} (ID: ${formula.id})`);
      }
    }

    // Remove any components with matching names that were not refreshed
    const componentNames = componentSeeds.map((seed) => seed.name);
    const existingComponents = await componentRepo.find({ where: { name: In(componentNames) } });

    for (const component of existingComponents) {
      if (![...createdComponentIds.values()].includes(component.id)) {
        await componentRepo.delete(component.id);
        console.log(`🧹 Removed extra component: ${component.name} (ID: ${component.id})`);
      }
    }

    console.log('\n✅ Pit/rail formulas and components refreshed successfully.');
  } catch (error) {
    console.error('❌ Error during pit/rail refresh:', error);
    throw error;
  } finally {
    await dataSource.destroy();
    console.log('🔌 Connection closed.');
  }
}

seedPitRailRefresh()
  .then(() => {
    console.log('\n🎉 Seed execution completed.');
    process.exit(0);
  })
  .catch((error) => {
    console.error('❌ Seed execution failed:', error);
    process.exit(1);
  });
