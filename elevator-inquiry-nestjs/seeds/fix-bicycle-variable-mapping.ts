import { DataSource } from 'typeorm';
import { Formula } from '../src/entities/formula.entity';
import { DatabaseConfig } from '../src/config/database.config';

async function fixBicycleVariableMapping() {
  console.log('🔧 Fixing bicycle cable formula variable mapping...\n');

  const dataSource = new DataSource(DatabaseConfig as any);
  await dataSource.initialize();

  try {
    const formulaRepo = dataSource.getRepository(Formula);

    const formula = await formulaRepo.findOne({ 
      where: { name: 'طول سیم بکسل' } 
    });

    if (!formula) {
      console.log('❌ Formula not found!');
      return;
    }

    console.log('📋 Current variable mappings:');
    console.log(JSON.stringify(formula.variableMappings, null, 2));

    // Fix the variable mapping - use 'pitDepth' as the key
    formula.variableMappings = {
      pitDepth: {
        source: 'calculated',
        description: 'طول چاله محاسبه شده از فرمول قبلی'
      }
    };

    await formulaRepo.save(formula);

    console.log('\n✅ Updated variable mappings:');
    console.log(JSON.stringify(formula.variableMappings, null, 2));

    console.log('\n✅ Formula updated successfully!');

  } catch (error) {
    console.error('❌ Error:', error.message);
  } finally {
    await dataSource.destroy();
  }
}

fixBicycleVariableMapping()
  .then(() => {
    console.log('\n🎉 Done!');
    process.exit(0);
  })
  .catch((error) => {
    console.error('Fatal error:', error);
    process.exit(1);
  });

