"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.SeedFormulasService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const formula_entity_1 = require("../entities/formula.entity");
const fs = require("fs");
const path = require("path");
let SeedFormulasService = class SeedFormulasService {
    formulaRepository;
    constructor(formulaRepository) {
        this.formulaRepository = formulaRepository;
    }
    async seedFormulas() {
        try {
            console.log('🌱 [STEP 1] Starting formulas seeding...');
            let formulasPath = path.join(process.cwd(), 'formulas-structure.json');
            if (!fs.existsSync(formulasPath)) {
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
            await this.formulaRepository.clear();
            console.log('✅ Cleared existing formulas');
            console.log('ℹ️  Lookup tables are no longer used - formulas now use direct calculations');
            console.log('🔢 [STEP 7] Seeding formulas...');
            console.log(`📋 Total formulas to seed: ${formulasData.keyFormulas.length}`);
            let formulaCount = 0;
            for (let i = 0; i < formulasData.keyFormulas.length; i++) {
                const formulaData = formulasData.keyFormulas[i];
                try {
                    console.log(`\n  [${i + 1}/${formulasData.keyFormulas.length}] Processing: "${formulaData.name}"`);
                    console.log(`    Category: ${formulaData.category}`);
                    console.log(`    Formula: ${formulaData.formula}`);
                    console.log(`    Inputs: ${JSON.stringify(formulaData.inputs)}`);
                    console.log(`    Output: ${formulaData.output}`);
                    console.log(`    ⚠️  SKIPPED: Old formula format no longer supported`);
                    continue;
                    if (formulaCount % 10 === 0) {
                        console.log(`\n  ⏳ Progress: ${formulaCount}/${formulasData.keyFormulas.length} formulas seeded...`);
                    }
                }
                catch (error) {
                    console.error(`\n  ❌ ERROR seeding formula "${formulaData.name}":`);
                    console.error(`    Error message: ${error.message}`);
                    console.error(`    Error stack:`, error.stack);
                    console.error(`    Formula data:`, JSON.stringify(formulaData, null, 2));
                }
            }
            console.log(`\n✅ [STEP 8] Seeded ${formulaCount} formulas successfully!`);
            console.log('🎉 Formula seeding completed!');
        }
        catch (error) {
            console.error('\n❌ FATAL ERROR in seedFormulas:');
            console.error('Error message:', error.message);
            console.error('Error stack:', error.stack);
            throw error;
        }
    }
};
exports.SeedFormulasService = SeedFormulasService;
exports.SeedFormulasService = SeedFormulasService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(formula_entity_1.Formula)),
    __metadata("design:paramtypes", [typeorm_2.Repository])
], SeedFormulasService);
//# sourceMappingURL=seed-formulas.service.js.map