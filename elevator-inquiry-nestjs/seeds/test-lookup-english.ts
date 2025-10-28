/**
 * Test seed with English keys for lookup table
 * Run with: npx ts-node seeds/test-lookup-english.ts
 */

import { DataSource } from 'typeorm';
import { LookupTable } from '../src/entities/lookup-table.entity';
import { DatabaseConfig } from '../src/config/database.config';

async function testLookupEnglish() {
  console.log('🧪 Testing lookup table with English keys...');

  const dataSource = new DataSource(DatabaseConfig as any);
  await dataSource.initialize();

  const lookupRepo = dataSource.getRepository(LookupTable);

  try {
    // Update the existing lookup table to include English keys
    const existingLookup = await lookupRepo.findOne({ where: { name: 'buildingTypeHeights' } });
    
    if (existingLookup) {
      // Update with both Persian and English keys
      existingLookup.data = {
        // Persian keys
        'مسکونی': 3.0,
        'اداری': 3.6,
        'تجاری': 4.0,
        // English keys
        'residential': 3.0,
        'office': 3.6,
        'commercial': 4.0
      };
      await lookupRepo.save(existingLookup);
      console.log('✅ Lookup table updated with English keys');
      console.log('Data:', existingLookup.data);
    } else {
      console.log('❌ Lookup table not found');
    }

  } catch (error) {
    console.error('❌ Error:', error);
  } finally {
    await dataSource.destroy();
  }
}

testLookupEnglish();

