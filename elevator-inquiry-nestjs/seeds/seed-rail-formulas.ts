/**
 * Seed script to create rail-related components and formulas
 * Run with: npx ts-node seeds/seed-rail-formulas.ts
 */

import { DataSource } from 'typeorm';
import { Component } from '../src/entities/component.entity';
import { Formula } from '../src/entities/formula.entity';
import { Category } from '../src/entities/category.entity';
import { DatabaseConfig } from '../src/config/database.config';

async function seedRailFormulas() {
  console.log('🌱 Starting seed for rail formulas...');

  const dataSource = new DataSource(DatabaseConfig as any);
  await dataSource.initialize();

  const componentRepo = dataSource.getRepository(Component);
  const formulaRepo = dataSource.getRepository(Formula);
  const categoryRepo = dataSource.getRepository(Category);

  try {
    // ========== 1. Check/Create Rail Category ==========
    console.log('\n📊 Checking rail category...');
    
    let railCategory = await categoryRepo.findOne({ where: { name: 'ریل' } });
    
    if (!railCategory) {
      console.log('⚠️  Rail category not found, creating it...');
      railCategory = categoryRepo.create({
        name: 'ریل',
        description: 'مدیریت ریل‌های آسانسور',
        columns: [
          { name: 'نوع', type: 'string' },
          { name: 'برند', type: 'string' },
          { name: 'مدل', type: 'string' },
          { name: 'کشور', type: 'string' },
          { name: 'واحد', type: 'string' }, // متر، شاخه و غیره
          { name: 'قیمت واحد', type: 'number' },
          { name: 'واحد پول', type: 'string' },
          { name: 'موجودی', type: 'number' },
          { name: 'یادداشت', type: 'string' },
        ],
        displaySection: 'door_rail',
        isActive: true,
      });
      await categoryRepo.save(railCategory);
      console.log('✅ Rail category created');
    } else {
      console.log('✅ Rail category exists (ID: ' + railCategory.id + ')');
    }

    // ========== 2. Check for pitDepth component ==========
    const pitDepthComp = await componentRepo.findOne({ where: { name: 'pitDepth' } });
    if (!pitDepthComp) {
      console.error('❌ pitDepth component not found! Please run seed-basic-components-formulas.ts first');
      process.exit(1);
    }
    console.log('✅ pitDepth component found (ID: ' + pitDepthComp.id + ')');

    // ========== 3. Create Component: selectedRailUnit (واحد ریل انتخاب شده) ==========
    console.log('\n🧩 Creating component: selectedRailUnit...');
    
    let selectedRailUnit = await componentRepo.findOne({ where: { name: 'selectedRailUnit' } });
    if (!selectedRailUnit) {
      selectedRailUnit = componentRepo.create({
        name: 'selectedRailUnit',
        label: 'واحد ریل',
        unit: '',
        description: 'واحد ریل انتخاب شده از دسته‌بندی (متر، شاخه و غیره)',
        sourceType: 'category',
        sourceConfig: {
          categoryId: railCategory.id,
          field: 'واحد'
        },
        usageType: 'display',
        displaySection: 'summary',
        displayFormat: 'واحد: {value}',
        isActive: true,
        priority: 3
      });
      await componentRepo.save(selectedRailUnit);
      console.log('✅ Component created: selectedRailUnit');
    } else {
      console.log('⏭️  Component already exists: selectedRailUnit');
    }

    // ========== 4. Create Component: selectedRailUnitPrice (قیمت واحد ریل) ==========
    console.log('\n🧩 Creating component: selectedRailUnitPrice...');
    
    let selectedRailUnitPrice = await componentRepo.findOne({ where: { name: 'selectedRailUnitPrice' } });
    if (!selectedRailUnitPrice) {
      selectedRailUnitPrice = componentRepo.create({
        name: 'selectedRailUnitPrice',
        label: 'قیمت واحد ریل',
        unit: 'تومان',
        description: 'قیمت واحد ریل انتخاب شده از دسته‌بندی',
        sourceType: 'category',
        sourceConfig: {
          categoryId: railCategory.id,
          field: 'قیمت واحد'
        },
        usageType: 'formula',
        isActive: true,
        priority: 3
      });
      await componentRepo.save(selectedRailUnitPrice);
      console.log('✅ Component created: selectedRailUnitPrice');
    } else {
      console.log('⏭️  Component already exists: selectedRailUnitPrice');
    }

    // ========== 5. Create Formula: railQuantity ==========
    console.log('\n📐 Creating formula: railQuantity...');

    let railQuantityFormula = await formulaRepo.findOne({ where: { name: 'محاسبه تعداد ریل' } });
    
    if (!railQuantityFormula) {
      railQuantityFormula = formulaRepo.create({
        name: 'محاسبه تعداد ریل',
        formula: 'ROUNDUP(pitDepth / 2.5)',
        description: 'محاسبه تعداد ریل مورد نیاز بر اساس طول چاله - گرد به عدد صحیح',
        targetSection: 'summary',
        targetField: 'railQuantity',
        variableMappings: {
          pitDepth: {
            source: 'calculated',
            description: 'طول چاله محاسبه شده از فرمول قبلی'
          }
        },
        calculationType: 'arithmetic',
        isActive: true,
        priority: 3
      });
      railQuantityFormula = await formulaRepo.save(railQuantityFormula);
      console.log(`✅ Formula created: railQuantity (ID: ${railQuantityFormula.id})`);
    } else {
      // Update existing formula to use new formula and targetSection
      if (railQuantityFormula.formula !== 'ROUNDUP(pitDepth / 2.5)' || 
          railQuantityFormula.targetSection !== 'summary') {
        railQuantityFormula.formula = 'ROUNDUP(pitDepth / 2.5)';
        railQuantityFormula.description = 'محاسبه تعداد ریل مورد نیاز بر اساس طول چاله - گرد به عدد صحیح';
        railQuantityFormula.targetSection = 'summary'; // Ensure it's in summary section
        railQuantityFormula = await formulaRepo.save(railQuantityFormula);
        console.log(`✅ Formula updated: railQuantity (ID: ${railQuantityFormula.id})`);
      } else {
        console.log(`⏭️  Formula already exists and up-to-date: railQuantity (ID: ${railQuantityFormula.id})`);
      }
    }

    // ========== 6. Create Component: railQuantity ==========
    console.log('\n🧩 Creating component: railQuantity...');
    
    let railQuantityComp = await componentRepo.findOne({ where: { name: 'railQuantity' } });
    if (!railQuantityComp) {
      railQuantityComp = componentRepo.create({
        name: 'railQuantity',
        label: 'تعداد ریل',
        unit: '',
        description: 'تعداد ریل مورد نیاز محاسبه شده',
        sourceType: 'formula',
        sourceConfig: {
          formulaId: railQuantityFormula.id
        },
        usageType: 'both',
        displaySection: 'summary',
        displayFormat: 'تعداد: {value}',
        isActive: true,
        priority: 4
      });
      await componentRepo.save(railQuantityComp);
      console.log('✅ Component created: railQuantity');
    } else {
      console.log('⏭️  Component already exists: railQuantity');
    }

    // ========== 7. Create Formula: railTotalPrice ==========
    console.log('\n📐 Creating formula: railTotalPrice...');

    let railTotalPriceFormula = await formulaRepo.findOne({ where: { name: 'محاسبه قیمت کل ریل' } });
    
    if (!railTotalPriceFormula) {
      railTotalPriceFormula = formulaRepo.create({
        name: 'محاسبه قیمت کل ریل',
        formula: 'railQuantity * selectedRailUnitPrice',
        description: 'محاسبه قیمت کل ریل (تعداد × قیمت واحد)',
        targetSection: 'summary',
        targetField: 'railTotalPrice',
        variableMappings: {
          railQuantity: {
            source: 'calculated',
            description: 'تعداد ریل محاسبه شده'
          },
          selectedRailUnitPrice: {
            source: 'calculated',
            description: 'قیمت واحد ریل از دسته‌بندی'
          }
        },
        calculationType: 'arithmetic',
        isActive: true,
        priority: 5
      });
      railTotalPriceFormula = await formulaRepo.save(railTotalPriceFormula);
      console.log(`✅ Formula created: railTotalPrice (ID: ${railTotalPriceFormula.id})`);
    } else {
      console.log(`⏭️  Formula already exists: railTotalPrice (ID: ${railTotalPriceFormula.id})`);
    }

    // ========== 8. Create Component: railTotalPrice ==========
    console.log('\n🧩 Creating component: railTotalPrice...');
    
    let railTotalPriceComp = await componentRepo.findOne({ where: { name: 'railTotalPrice' } });
    if (!railTotalPriceComp) {
      railTotalPriceComp = componentRepo.create({
        name: 'railTotalPrice',
        label: 'قیمت کل ریل',
        unit: 'تومان',
        description: 'قیمت کل ریل محاسبه شده',
        sourceType: 'formula',
        sourceConfig: {
          formulaId: railTotalPriceFormula.id
        },
        usageType: 'display',
        displaySection: 'summary',
        displayFormat: 'قیمت کل ریل: {value} {unit}',
        isActive: true,
        priority: 6
      });
      await componentRepo.save(railTotalPriceComp);
      console.log('✅ Component created: railTotalPrice');
    } else {
      console.log('⏭️  Component already exists: railTotalPrice');
    }

    console.log('\n✅ Seed completed successfully!');
    console.log('\n📋 Summary:');
    console.log('   - 1 Category: ریل');
    console.log('   - 3 Components: selectedRailUnit, selectedRailUnitPrice, railQuantity, railTotalPrice');
    console.log('   - 2 Formulas: railQuantity, railTotalPrice');
    console.log('\n📊 Formula Chain:');
    console.log('   1. pitDepth (from previous seed)');
      console.log('   2. railQuantity = ROUNDUP(pitDepth / 2.5)');
    console.log('   3. selectedRailUnitPrice (from rail category)');
    console.log('   4. railTotalPrice = railQuantity * selectedRailUnitPrice');

  } catch (error) {
    console.error('❌ Error during seeding:', error);
  } finally {
    await dataSource.destroy();
  }
}

// Run the seed
seedRailFormulas()
  .then(() => {
    console.log('\n🎉 All done!');
    process.exit(0);
  })
  .catch((error) => {
    console.error('❌ Fatal error:', error);
    process.exit(1);
  });

