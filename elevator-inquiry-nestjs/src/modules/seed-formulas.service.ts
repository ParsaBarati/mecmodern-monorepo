import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Formula } from '../entities/formula.entity';
import * as fs from 'fs';
import * as path from 'path';

@Injectable()
export class SeedFormulasService {
  constructor(
    @InjectRepository(Formula)
    private readonly formulaRepository: Repository<Formula>,
  ) {}

  async seedFormulas() {
    try {
      console.log('🌱 [STEP 1] Starting formulas seeding...');

      // Try multiple possible paths
      let formulasPath = path.join(process.cwd(), 'formulas-structure.json');
      
      if (!fs.existsSync(formulasPath)) {
        // Try in the project root for compiled version
        formulasPath = path.join(__dirname, '../../formulas-structure.json');
      }
      
      console.log('📁 [STEP 2] Looking for formulas file at:', formulasPath);
      console.log('📁 File exists:', fs.existsSync(formulasPath));
      
      if (!fs.existsSync(formulasPath)) {
        const errorMsg = `⚠️  formulas-structure.json not found at ${formulasPath}`;
        console.error(errorMsg);
        console.log('⚠️  Current directory:', process.cwd());
        console.log('⚠️  __dirname:', __dirname);
        throw new Error(errorMsg);
      }

      console.log('📄 [STEP 3] Reading file...');
      const formulasData = JSON.parse(fs.readFileSync(formulasPath, 'utf8'));
      
      console.log('📊 [STEP 4] Loaded data keys:', Object.keys(formulasData));
      console.log('📊 Total keyFormulas:', formulasData.keyFormulas?.length || 0);
      console.log('📊 Total lookupTables:', formulasData.lookupTables ? Object.keys(formulasData.lookupTables).length : 0);

      if (!formulasData.keyFormulas || formulasData.keyFormulas.length === 0) {
        throw new Error('No keyFormulas found in formulas-structure.json');
      }

      console.log('🗑️  [STEP 5] Clearing existing data...');
      // Clear existing formulas
      await this.formulaRepository.clear();

      console.log('✅ Cleared existing formulas');
      console.log('ℹ️  Lookup tables are no longer used - formulas now use direct calculations');

      console.log('🔢 [STEP 7] Seeding formulas...');
      console.log(`📋 Total formulas to seed: ${formulasData.keyFormulas.length}`);
      
      // Seed formulas
      let formulaCount = 0;
      for (let i = 0; i < formulasData.keyFormulas.length; i++) {
        const formulaData = formulasData.keyFormulas[i];
        try {
          console.log(`\n  [${i + 1}/${formulasData.keyFormulas.length}] Processing: "${formulaData.name}"`);
          console.log(`    Category: ${formulaData.category}`);
          console.log(`    Formula: ${formulaData.formula}`);
          console.log(`    Inputs: ${JSON.stringify(formulaData.inputs)}`);
          console.log(`    Output: ${formulaData.output}`);
          
          // DISABLED: Old formula format no longer supported
          // New formulas should be created through the admin panel with variableMappings
          console.log(`    ⚠️  SKIPPED: Old formula format no longer supported`);
          continue;
          
          /*const formula = this.formulaRepository.create({
            name: formulaData.name,
            targetSection: formulaData.category || 'accessories',
            targetField: formulaData.field || '',
            formula: formulaData.formula,
            description: formulaData.description || '',
            variableMappings: {},
            calculationType: 'arithmetic',
            isActive: true,
            priority: formulaCount,
          });*/

          // Formula saving disabled - see above
          // await this.formulaRepository.save(formula);
          // formulaCount++;
          // console.log(`    ✅ Saved successfully! (${formulaCount} total)`);
          
          if (formulaCount % 10 === 0) {
            console.log(`\n  ⏳ Progress: ${formulaCount}/${formulasData.keyFormulas.length} formulas seeded...`);
          }
        } catch (error) {
          console.error(`\n  ❌ ERROR seeding formula "${formulaData.name}":`);
          console.error(`    Error message: ${error.message}`);
          console.error(`    Error stack:`, error.stack);
          console.error(`    Formula data:`, JSON.stringify(formulaData, null, 2));
        }
      }

      console.log(`\n✅ [STEP 8] Seeded ${formulaCount} formulas successfully!`);
      console.log('🎉 Formula seeding completed!');
    } catch (error) {
      console.error('\n❌ FATAL ERROR in seedFormulas:');
      console.error('Error message:', error.message);
      console.error('Error stack:', error.stack);
      throw error;
    }
  }

}

