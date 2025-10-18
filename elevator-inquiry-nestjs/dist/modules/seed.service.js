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
exports.SeedService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const motor_entity_1 = require("../entities/motor.entity");
const sheave_entity_1 = require("../entities/sheave.entity");
const rope_entity_1 = require("../entities/rope.entity");
const liner_entity_1 = require("../entities/liner.entity");
const switch_entity_1 = require("../entities/switch.entity");
const drive_entity_1 = require("../entities/drive.entity");
let SeedService = class SeedService {
    motorRepository;
    sheaveRepository;
    ropeRepository;
    linerRepository;
    switchRepository;
    driveRepository;
    constructor(motorRepository, sheaveRepository, ropeRepository, linerRepository, switchRepository, driveRepository) {
        this.motorRepository = motorRepository;
        this.sheaveRepository = sheaveRepository;
        this.ropeRepository = ropeRepository;
        this.linerRepository = linerRepository;
        this.switchRepository = switchRepository;
        this.driveRepository = driveRepository;
    }
    async seedDatabase() {
        console.log('🌱 Starting database seeding...');
        try {
            const motorCount = await this.motorRepository.count();
            if (motorCount > 0) {
                console.log('✅ Database already seeded, skipping...');
                return;
            }
            const motors = [
                {
                    brand: 'ThyssenKrupp',
                    model: 'TK-1000',
                    system: 'geared',
                    country: 'Germany',
                    ratioAllowed: '1:1',
                    speedMin: 0.5,
                    speedMax: 1.0,
                    ratedLoadMin: 630,
                    ratedLoadMax: 1000,
                    totalRiseMin: 10,
                    totalRiseMax: 30,
                    sheaveDiaMinMm: 400,
                    sheaveDiaMaxMm: 600,
                    ropeCountMin: 4,
                    ropeCountMax: 6,
                    driveCompat: '3VF',
                    powerKw: 7.5,
                    price: 15000000,
                    currency: 'IRT',
                    stock: 10,
                    isActive: true,
                },
                {
                    brand: 'Mitsubishi',
                    model: 'MEL-2000',
                    system: 'gearless',
                    country: 'Japan',
                    ratioAllowed: '1:1',
                    speedMin: 1.0,
                    speedMax: 2.5,
                    ratedLoadMin: 1000,
                    ratedLoadMax: 1600,
                    totalRiseMin: 20,
                    totalRiseMax: 50,
                    sheaveDiaMinMm: 600,
                    sheaveDiaMaxMm: 800,
                    ropeCountMin: 6,
                    ropeCountMax: 8,
                    driveCompat: 'AC2',
                    powerKw: 15.0,
                    price: 25000000,
                    currency: 'IRT',
                    stock: 8,
                    isActive: true,
                },
                {
                    brand: 'Fujitec',
                    model: 'FJ-3000',
                    system: 'gearless',
                    country: 'Japan',
                    ratioAllowed: '1:1',
                    speedMin: 1.5,
                    speedMax: 3.0,
                    ratedLoadMin: 1600,
                    ratedLoadMax: 2000,
                    totalRiseMin: 30,
                    totalRiseMax: 80,
                    sheaveDiaMinMm: 800,
                    sheaveDiaMaxMm: 1000,
                    ropeCountMin: 8,
                    ropeCountMax: 10,
                    driveCompat: 'VFD',
                    powerKw: 22.0,
                    price: 35000000,
                    currency: 'IRT',
                    stock: 5,
                    isActive: true,
                },
            ];
            const sheaves = [
                {
                    model: 'SH-400',
                    diameterMm: 400,
                    grooveCount: 4,
                    grooveWidthMm: 10,
                    price: 2000000,
                    currency: 'IRT',
                    stock: 20,
                    isActive: true,
                },
                {
                    model: 'SH-600',
                    diameterMm: 600,
                    grooveCount: 6,
                    grooveWidthMm: 12,
                    price: 3000000,
                    currency: 'IRT',
                    stock: 15,
                    isActive: true,
                },
                {
                    model: 'SH-800',
                    diameterMm: 800,
                    grooveCount: 8,
                    grooveWidthMm: 14,
                    price: 4000000,
                    currency: 'IRT',
                    stock: 10,
                    isActive: true,
                },
            ];
            const ropes = [
                {
                    brand: 'Bridon',
                    ropeDiaMm: 8,
                    pricePerMeter: 50000,
                    currency: 'IRT',
                    stock: 1000,
                    isActive: true,
                },
                {
                    brand: 'Bridon',
                    ropeDiaMm: 10,
                    pricePerMeter: 70000,
                    currency: 'IRT',
                    stock: 800,
                    isActive: true,
                },
                {
                    brand: 'WireCo',
                    ropeDiaMm: 12,
                    pricePerMeter: 90000,
                    currency: 'IRT',
                    stock: 600,
                    isActive: true,
                },
                {
                    brand: 'WireCo',
                    ropeDiaMm: 14,
                    pricePerMeter: 120000,
                    currency: 'IRT',
                    stock: 400,
                    isActive: true,
                },
            ];
            const liners = [
                {
                    type: 'LIN-8',
                    material: 'Polyurethane',
                    price: 80000,
                    currency: 'IRT',
                    stock: 60,
                    isActive: true,
                },
                {
                    type: 'LIN-10',
                    material: 'Polyurethane',
                    price: 90000,
                    currency: 'IRT',
                    stock: 55,
                    isActive: true,
                },
                {
                    type: 'LIN-12',
                    material: 'Nylon',
                    price: 120000,
                    currency: 'IRT',
                    stock: 30,
                    isActive: true,
                },
                {
                    type: 'LIN-14',
                    material: 'Steel',
                    price: 150000,
                    currency: 'IRT',
                    stock: 25,
                    isActive: true,
                },
            ];
            const switches = [
                {
                    brand: 'Schneider',
                    type: 'Limit Switch',
                    model: 'LS-100',
                    price: 200000,
                    currency: 'IRT',
                    stock: 20,
                    isActive: true,
                },
                {
                    brand: 'Schneider',
                    type: 'Proximity Switch',
                    model: 'PS-200',
                    price: 350000,
                    currency: 'IRT',
                    stock: 15,
                    isActive: true,
                },
                {
                    brand: 'Siemens',
                    type: 'Emergency Switch',
                    model: 'ES-300',
                    price: 500000,
                    currency: 'IRT',
                    stock: 10,
                    isActive: true,
                },
                {
                    brand: 'Siemens',
                    type: 'Door Switch',
                    model: 'DS-400',
                    price: 180000,
                    currency: 'IRT',
                    stock: 25,
                    isActive: true,
                },
            ];
            const drives = [
                {
                    model: '3VF-7.5',
                    driveType: '3VF',
                    powerKw: 7.5,
                    price: 8000000,
                    currency: 'IRT',
                    stock: 12,
                    isActive: true,
                },
                {
                    model: 'AC2-15',
                    driveType: 'AC2',
                    powerKw: 15.0,
                    price: 12000000,
                    currency: 'IRT',
                    stock: 8,
                    isActive: true,
                },
                {
                    model: 'VFD-22',
                    driveType: 'VFD',
                    powerKw: 22.0,
                    price: 15000000,
                    currency: 'IRT',
                    stock: 6,
                    isActive: true,
                },
                {
                    model: 'Servo-30',
                    driveType: 'Servo',
                    powerKw: 30.0,
                    price: 20000000,
                    currency: 'IRT',
                    stock: 4,
                    isActive: true,
                },
            ];
            await this.motorRepository.save(motors);
            await this.sheaveRepository.save(sheaves);
            await this.ropeRepository.save(ropes);
            await this.linerRepository.save(liners);
            await this.switchRepository.save(switches);
            await this.driveRepository.save(drives);
            console.log('✅ Database seeded successfully!');
            console.log(`   📊 Motors: ${motors.length} items`);
            console.log(`   🔘 Sheaves: ${sheaves.length} items`);
            console.log(`   🪢 Ropes: ${ropes.length} items`);
            console.log(`   📦 Liners: ${liners.length} items`);
            console.log(`   🔌 Switches: ${switches.length} items`);
            console.log(`   ⚡ Drives: ${drives.length} items`);
        }
        catch (error) {
            console.error('❌ Error seeding database:', error);
            throw error;
        }
    }
};
exports.SeedService = SeedService;
exports.SeedService = SeedService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(motor_entity_1.Motor)),
    __param(1, (0, typeorm_1.InjectRepository)(sheave_entity_1.Sheave)),
    __param(2, (0, typeorm_1.InjectRepository)(rope_entity_1.Rope)),
    __param(3, (0, typeorm_1.InjectRepository)(liner_entity_1.Liner)),
    __param(4, (0, typeorm_1.InjectRepository)(switch_entity_1.Switch)),
    __param(5, (0, typeorm_1.InjectRepository)(drive_entity_1.Drive)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository])
], SeedService);
//# sourceMappingURL=seed.service.js.map