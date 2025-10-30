import { DataSource } from 'typeorm';
import { Formula } from '../src/entities/formula.entity';
import { DatabaseConfig } from '../src/config/database.config';

async function fixBicyclePriority() {
  console.log('🔧 Fixing bicycle cable formula priority...\n');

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

    console.log(`📋 Current priority: ${formula.priority}`);

    // Set priority to 5 (after floorHeight=1, pitDepth=2, railQuantity=3, railTotalPrice=5)
    formula.priority = 4;

    await formulaRepo.save(formula);

    console.log(`✅ Updated priority: ${formula.priority}`);
    console.log('\n✅ Formula updated successfully!');

    // Show formula execution order
    const allFormulas = await formulaRepo.find({ 
      where: { isActive: true },
      order: { priority: 'ASC' }
    });
    
    console.log('\n📊 Formula Execution Order:');
    allFormulas.forEach((f, idx) => {
      console.log(`   ${idx + 1}. [Priority ${f.priority}] ${f.name} → ${f.targetField}`);
    });

  } catch (error) {
    console.error('❌ Error:', error.message);
  } finally {
    await dataSource.destroy();
  }
}

fixBicyclePriority()
  .then(() => {
    console.log('\n🎉 Done!');
    process.exit(0);
  })
  .catch((error) => {
    console.error('Fatal error:', error);
    process.exit(1);
  });

