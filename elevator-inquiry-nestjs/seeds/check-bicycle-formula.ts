import { DataSource } from 'typeorm';
import { Formula } from '../src/entities/formula.entity';
import { Component } from '../src/entities/component.entity';
import { DatabaseConfig } from '../src/config/database.config';

async function checkBicycleFormula() {
  console.log('🔍 Checking bicycle cable formula...\n');

  const dataSource = new DataSource(DatabaseConfig as any);
  await dataSource.initialize();

  try {
    const formulaRepo = dataSource.getRepository(Formula);
    const componentRepo = dataSource.getRepository(Component);

    // Check formula
    const formula = await formulaRepo.findOne({ 
      where: { name: 'طول سیم بکسل' } 
    });

    if (!formula) {
      console.log('❌ Formula NOT FOUND in database!');
      console.log('\n💡 Run: npx ts-node seeds/seed-bicycle-cable-formula.ts');
    } else {
      console.log('✅ Formula FOUND:');
      console.log(`   ID: ${formula.id}`);
      console.log(`   Name: ${formula.name}`);
      console.log(`   Formula: ${formula.formula}`);
      console.log(`   Target Section: ${formula.targetSection}`);
      console.log(`   Target Field: ${formula.targetField}`);
      console.log(`   Is Active: ${formula.isActive ? '✅ YES' : '❌ NO'}`);
      console.log(`   Priority: ${formula.priority}`);
      console.log(`   Variable Mappings: ${JSON.stringify(formula.variableMappings, null, 2)}`);
      
      if (!formula.isActive) {
        console.log('\n⚠️  WARNING: Formula is NOT ACTIVE!');
        console.log('   You need to activate it in admin panel or update database.');
      }
    }

    console.log('\n');

    // Check component
    const component = await componentRepo.findOne({ 
      where: { name: 'bicycleGuideLength' } 
    });

    if (!component) {
      console.log('❌ Component NOT FOUND in database!');
      console.log('\n💡 Run: npx ts-node seeds/seed-bicycle-cable-formula.ts');
    } else {
      console.log('✅ Component FOUND:');
      console.log(`   ID: ${component.id}`);
      console.log(`   Name: ${component.name}`);
      console.log(`   Label: ${component.label}`);
      console.log(`   Source Type: ${component.sourceType}`);
      console.log(`   Usage Type: ${component.usageType}`);
      console.log(`   Display Section: ${component.displaySection}`);
      console.log(`   Is Active: ${component.isActive ? '✅ YES' : '❌ NO'}`);
      console.log(`   Source Config: ${JSON.stringify(component.sourceConfig)}`);
      
      if (!component.isActive) {
        console.log('\n⚠️  WARNING: Component is NOT ACTIVE!');
        console.log('   You need to activate it in admin panel or update database.');
      }
    }

    // Check all active formulas
    console.log('\n\n📋 All Active Formulas:');
    const allFormulas = await formulaRepo.find({ 
      where: { isActive: true },
      order: { priority: 'ASC' }
    });
    
    console.log(`   Total: ${allFormulas.length} formulas\n`);
    allFormulas.forEach(f => {
      console.log(`   ${f.priority}. ${f.name} (${f.targetSection}.${f.targetField})`);
    });

  } catch (error) {
    console.error('❌ Error:', error.message);
  } finally {
    await dataSource.destroy();
  }
}

checkBicycleFormula()
  .then(() => {
    console.log('\n✅ Check complete!');
    process.exit(0);
  })
  .catch((error) => {
    console.error('Fatal error:', error);
    process.exit(1);
  });

