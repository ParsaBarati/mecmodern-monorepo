/**
 * Seed script to create basic components and formulas
 * Run with: npx ts-node seeds/seed-basic-components-formulas.ts
 */

import { DataSource } from 'typeorm';
import { Component } from '../src/entities/component.entity';
import { Formula } from '../src/entities/formula.entity';
import { LookupTable } from '../src/entities/lookup-table.entity';
import { DatabaseConfig } from '../src/config/database.config';

async function seedBasicComponentsAndFormulas() {
  console.log('🌱 Starting seed for basic components and formulas...');

  const dataSource = new DataSource(DatabaseConfig as any);
  await dataSource.initialize();

  const componentRepo = dataSource.getRepository(Component);
  const formulaRepo = dataSource.getRepository(Formula);
  const lookupRepo = dataSource.getRepository(LookupTable);

  try {
    // ========== 1. Create Lookup Table ==========
    console.log('\n📊 Creating lookup table...');
    
    const existingLookup = await lookupRepo.findOne({ where: { name: 'buildingTypeHeights' } });
    let buildingTypeLookup;
    
    if (!existingLookup) {
      buildingTypeLookup = lookupRepo.create({
        name: 'buildingTypeHeights',
        description: 'ارتفاع پیش‌فرض طبقات بر اساس نوع کاربری',
        data: {
          'مسکونی': 3.6,
          'اداری': 4.5,
          'تجاری': 6.0,
          'بیمارستان': 4.5,
          'residential': 3.6,
          'office': 4.5,
          'commercial': 6.0
        },
        isActive: true
      });
      await lookupRepo.save(buildingTypeLookup);
      console.log('✅ Lookup table created: buildingTypeHeights');
    } else {
      // Update existing lookup table with correct values
      buildingTypeLookup = existingLookup;
      const correctData = {
        'مسکونی': 3.6,
        'اداری': 4.5,
        'تجاری': 6.0,
        'بیمارستان': 4.5,
        'residential': 3.6,
        'office': 4.5,
        'commercial': 6.0
      };
      
      // Check if data needs update
      const currentData = JSON.stringify(buildingTypeLookup.data);
      const newData = JSON.stringify(correctData);
      
      if (currentData !== newData) {
        buildingTypeLookup.data = correctData;
        await lookupRepo.save(buildingTypeLookup);
        console.log('✅ Lookup table updated with correct values: buildingTypeHeights');
      } else {
        console.log('⏭️  Lookup table already exists and up-to-date: buildingTypeHeights');
      }
    }

    // ========== 2. Create Input Components ==========
    console.log('\n🧩 Creating input components...');

    const inputComponents = [
      {
        name: 'buildingType',
        label: 'نوع کاربری ساختمان',
        unit: '',
        description: 'نوع کاربری ساختمان (مسکونی، اداری، تجاری)',
        sourceType: 'userInput',
        sourceConfig: { fieldName: 'buildingType' },
        usageType: 'formula',
        isActive: true,
        priority: 0
      },
      {
        name: 'floors',
        label: 'تعداد طبقات',
        unit: 'طبقه',
        description: 'تعداد کل طبقات ساختمان',
        sourceType: 'userInput',
        sourceConfig: { fieldName: 'floors' },
        usageType: 'both',
        displaySection: 'building_info',
        displayFormat: '{value} {unit}',
        isActive: true,
        priority: 0
      },
      {
        name: 'speed',
        label: 'سرعت آسانسور',
        unit: 'متر بر ثانیه',
        description: 'سرعت حرکت کابین',
        sourceType: 'userInput',
        sourceConfig: { fieldName: 'speed' },
        usageType: 'formula',
        isActive: true,
        priority: 0
      },
      {
        name: 'capacity',
        label: 'ظرفیت',
        unit: 'کیلوگرم',
        description: 'ظرفیت بارگذاری آسانسور',
        sourceType: 'userInput',
        sourceConfig: { fieldName: 'capacity' },
        usageType: 'both',
        displaySection: 'building_info',
        displayFormat: '{value} {unit}',
        isActive: true,
        priority: 0
      }
    ];

    for (const compData of inputComponents) {
      const existing = await componentRepo.findOne({ where: { name: compData.name } });
      if (!existing) {
        const comp = componentRepo.create(compData);
        await componentRepo.save(comp);
        console.log(`✅ Component created: ${compData.name}`);
      } else {
        console.log(`⏭️  Component already exists: ${compData.name}`);
      }
    }

    // ========== 3. Create Formula 1: floorHeight ==========
    console.log('\n📐 Creating formula: floorHeight...');

    const existingFloorHeightFormula = await formulaRepo.findOne({ where: { name: 'محاسبه ارتفاع میانگین طبقات' } });
    let floorHeightFormula;

    if (!existingFloorHeightFormula) {
      floorHeightFormula = formulaRepo.create({
        name: 'محاسبه ارتفاع میانگین طبقات',
        formula: "LOOKUP(buildingType, 'buildingTypeHeights')",
        description: 'جستجوی ارتفاع طبقه بر اساس نوع کاربری ساختمان',
        targetSection: 'building_info',
        targetField: 'floorHeight',
        variableMappings: {
          buildingType: {
            source: 'userInput',
            description: 'نوع کاربری ساختمان از فرم کاربر'
          }
        },
        calculationType: 'lookup',
        isActive: true,
        priority: 1
      });
      floorHeightFormula = await formulaRepo.save(floorHeightFormula);
      console.log(`✅ Formula created: floorHeight (ID: ${floorHeightFormula.id})`);
    } else {
      floorHeightFormula = existingFloorHeightFormula;
      console.log(`⏭️  Formula already exists: floorHeight (ID: ${floorHeightFormula.id})`);
    }

    // ========== 4. Create Component: floorHeight ==========
    console.log('\n🧩 Creating output component: floorHeight...');

    const existingFloorHeightComp = await componentRepo.findOne({ where: { name: 'floorHeight' } });
    if (!existingFloorHeightComp) {
      const floorHeightComp = componentRepo.create({
        name: 'floorHeight',
        label: 'ارتفاع میانگین طبقات',
        unit: 'متر',
        description: 'ارتفاع میانگین طبقات محاسبه شده بر اساس نوع کاربری',
        sourceType: 'formula',
        sourceConfig: { formulaId: floorHeightFormula.id },
        usageType: 'both',
        displaySection: 'building_info',
        displayFormat: 'ارتفاع طبقات: {value} {unit}',
        isActive: true,
        priority: 1
      });
      await componentRepo.save(floorHeightComp);
      console.log('✅ Component created: floorHeight');
    } else {
      console.log('⏭️  Component already exists: floorHeight');
    }

    // ========== 5. Create Formula 2: pitDepth ==========
    console.log('\n📐 Creating formula: pitDepth...');

    const existingPitDepthFormula = await formulaRepo.findOne({ where: { name: 'محاسبه طول چاله آسانسور' } });
    let pitDepthFormula;

    if (!existingPitDepthFormula) {
      pitDepthFormula = formulaRepo.create({
        name: 'محاسبه طول چاله آسانسور',
        formula: '((stops - 1) * floorHeight) + 6',
        description: 'محاسبه طول چاله بر اساس تعداد توقف و ارتفاع طبقات',
        targetSection: 'building_info',
        targetField: 'pitDepth',
        variableMappings: {
          stops: {
            source: 'userInput',
            description: 'تعداد توقف از فرم کاربر'
          },
          floorHeight: {
            source: 'calculated',
            description: 'ارتفاع محاسبه شده از فرمول قبلی'
          }
        },
        calculationType: 'arithmetic',
        isActive: true,
        priority: 2
      });
      pitDepthFormula = await formulaRepo.save(pitDepthFormula);
      console.log(`✅ Formula created: pitDepth (ID: ${pitDepthFormula.id})`);
    } else {
      // Update existing formula if it's different
      pitDepthFormula = existingPitDepthFormula;
      if (pitDepthFormula.formula !== '((stops - 1) * floorHeight) + 6') {
        pitDepthFormula.formula = '((stops - 1) * floorHeight) + 6';
        pitDepthFormula.description = 'محاسبه طول چاله بر اساس تعداد توقف و ارتفاع طبقات';
        pitDepthFormula.variableMappings = {
          stops: {
            source: 'userInput',
            description: 'تعداد توقف از فرم کاربر'
          },
          floorHeight: {
            source: 'calculated',
            description: 'ارتفاع محاسبه شده از فرمول قبلی'
          }
        };
        pitDepthFormula = await formulaRepo.save(pitDepthFormula);
        console.log(`✅ Formula updated: pitDepth (ID: ${pitDepthFormula.id})`);
      } else {
        console.log(`⏭️  Formula already exists and up-to-date: pitDepth (ID: ${pitDepthFormula.id})`);
      }
    }

    // ========== 6. Create Component: pitDepth ==========
    console.log('\n🧩 Creating output component: pitDepth...');

    const existingPitDepthComp = await componentRepo.findOne({ where: { name: 'pitDepth' } });
    if (!existingPitDepthComp) {
      const pitDepthComp = componentRepo.create({
        name: 'pitDepth',
        label: 'طول چاله آسانسور',
        unit: 'متر',
        description: 'عمق چاله مورد نیاز برای نصب آسانسور',
        sourceType: 'formula',
        sourceConfig: { formulaId: pitDepthFormula.id },
        usageType: 'both',
        displaySection: 'building_info',
        displayFormat: 'عمق چاله: {value} {unit}',
        isActive: true,
        priority: 2
      });
      await componentRepo.save(pitDepthComp);
      console.log('✅ Component created: pitDepth');
    } else {
      console.log('⏭️  Component already exists: pitDepth');
    }

    console.log('\n✅ Seed completed successfully!');
    console.log('\n📋 Summary:');
    console.log('   - 1 Lookup Table: buildingTypeHeights');
    console.log('   - 4 Input Components: buildingType, floors, speed, capacity');
    console.log('   - 2 Formulas: floorHeight, pitDepth');
    console.log('   - 2 Output Components: floorHeight, pitDepth');

  } catch (error) {
    console.error('❌ Error during seeding:', error);
  } finally {
    await dataSource.destroy();
  }
}

// Run the seed
seedBasicComponentsAndFormulas()
  .then(() => {
    console.log('\n🎉 All done!');
    process.exit(0);
  })
  .catch((error) => {
    console.error('❌ Fatal error:', error);
    process.exit(1);
  });

