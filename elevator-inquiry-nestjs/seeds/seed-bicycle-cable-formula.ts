import { DataSource } from 'typeorm';
import { Formula } from '../src/entities/formula.entity';
import { Component } from '../src/entities/component.entity';
import { DatabaseConfig } from '../src/config/database.config';

async function seedBicycleCableFormula() {
  console.log('🌱 Starting seed for bicycle cable formula...');

  const dataSource = new DataSource(DatabaseConfig as any);
  await dataSource.initialize();

  try {

    const formulaRepo = dataSource.getRepository(Formula);
    const componentRepo = dataSource.getRepository(Component);

    // ========== 1. Create Formula: bicycleGuideLength ==========
    console.log('\n📐 Creating formula: bicycleGuideLength...');

    let bicycleGuideLengthFormula = await formulaRepo.findOne({ 
      where: { name: 'طول سیم بکسل' } 
    });

    if (!bicycleGuideLengthFormula) {
      bicycleGuideLengthFormula = formulaRepo.create({
        name: 'طول سیم بکسل',
        formula: '(pitDepth * 2) + 4',
        description: 'محاسبه طول سیم بکسل مورد نیاز بر اساس طول چاله',
        targetSection: 'accessories',
        targetField: 'bicycleGuideLength',
        variableMappings: {
          'pitDepth': {
            source: 'calculated',
            description: 'طول چاله محاسبه شده از فرمول قبلی'
          }
        },
        calculationType: 'arithmetic',
        isActive: true,
        priority: 5
      });
      bicycleGuideLengthFormula = await formulaRepo.save(bicycleGuideLengthFormula);
      console.log(`✅ Formula created: bicycleGuideLength (ID: ${bicycleGuideLengthFormula.id})`);
    } else {
      // Update existing formula
      if (bicycleGuideLengthFormula.formula !== '(pitDepth * 2) + 4' || 
          bicycleGuideLengthFormula.targetSection !== 'accessories') {
        bicycleGuideLengthFormula.formula = '(pitDepth * 2) + 4';
        bicycleGuideLengthFormula.description = 'محاسبه طول سیم بکسل مورد نیاز بر اساس طول چاله';
        bicycleGuideLengthFormula.targetSection = 'accessories';
        bicycleGuideLengthFormula.targetField = 'bicycleGuideLength';
        bicycleGuideLengthFormula.variableMappings = {
          'pitDepth': {
            source: 'calculated',
            description: 'طول چاله محاسبه شده از فرمول قبلی'
          }
        };
        bicycleGuideLengthFormula = await formulaRepo.save(bicycleGuideLengthFormula);
        console.log(`✅ Formula updated: bicycleGuideLength (ID: ${bicycleGuideLengthFormula.id})`);
      } else {
        console.log(`⏭️  Formula already exists and up-to-date: bicycleGuideLength (ID: ${bicycleGuideLengthFormula.id})`);
      }
    }

    // ========== 2. Create Component: bicycleGuideLength ==========
    console.log('\n🧩 Creating component: bicycleGuideLength...');

    let bicycleGuideLengthComp = await componentRepo.findOne({ 
      where: { name: 'bicycleGuideLength' } 
    });

    if (!bicycleGuideLengthComp) {
      bicycleGuideLengthComp = componentRepo.create({
        name: 'bicycleGuideLength',
        label: 'طول سیم بکسل',
        unit: 'متر',
        description: 'طول سیم بکسل محاسبه شده بر اساس طول چاله',
        sourceType: 'formula',
        sourceConfig: {
          formulaId: bicycleGuideLengthFormula.id
        },
        usageType: 'both',
        displaySection: 'accessories',
        displayFormat: '{value} {unit}',
        isActive: true,
        priority: 5
      });
      await componentRepo.save(bicycleGuideLengthComp);
      console.log('✅ Component created: bicycleGuideLength');
    } else {
      console.log('⏭️  Component already exists: bicycleGuideLength');
    }

    console.log('\n✅ Seed completed successfully!');
    console.log('\n📋 Summary:');
    console.log('   - 1 Formula: bicycleGuideLength = (pitDepth * 2) + 4');
    console.log('   - 1 Component: bicycleGuideLength (طول سیم بکسل)');
    console.log('\n📊 Formula details:');
    console.log('   - Input: pitDepth (از فرمول محاسبه طول چاله)');
    console.log('   - Output: طول سیم بکسل به متر');
    console.log('   - مثال: اگر pitDepth = 27.6 متر → bicycleGuideLength = 59.2 متر');

  } catch (error) {
    console.error('❌ Error during seeding:', error);
  } finally {
    await dataSource.destroy();
  }
}

// Run the seed
seedBicycleCableFormula()
  .then(() => {
    console.log('\n🎉 All done!');
    process.exit(0);
  })
  .catch((error) => {
    console.error('Fatal error:', error);
    process.exit(1);
  });

