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
exports.DataSyncService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const category_entity_1 = require("../entities/category.entity");
const category_row_entity_1 = require("../entities/category-row.entity");
const motor_entity_1 = require("../entities/motor.entity");
const sheave_entity_1 = require("../entities/sheave.entity");
const rope_entity_1 = require("../entities/rope.entity");
const liner_entity_1 = require("../entities/liner.entity");
const switch_entity_1 = require("../entities/switch.entity");
const drive_entity_1 = require("../entities/drive.entity");
let DataSyncService = class DataSyncService {
    categoryRepository;
    rowRepository;
    motorRepository;
    sheaveRepository;
    ropeRepository;
    linerRepository;
    switchRepository;
    driveRepository;
    constructor(categoryRepository, rowRepository, motorRepository, sheaveRepository, ropeRepository, linerRepository, switchRepository, driveRepository) {
        this.categoryRepository = categoryRepository;
        this.rowRepository = rowRepository;
        this.motorRepository = motorRepository;
        this.sheaveRepository = sheaveRepository;
        this.ropeRepository = ropeRepository;
        this.linerRepository = linerRepository;
        this.switchRepository = switchRepository;
        this.driveRepository = driveRepository;
    }
    async syncAllData() {
        console.log('🔄 Starting data synchronization...');
        await this.syncMotors();
        await this.syncSheaves();
        await this.syncRopes();
        await this.syncLiners();
        await this.syncSwitches();
        await this.syncDrives();
        console.log('✅ Data synchronization completed!');
    }
    async syncMotors() {
        const category = await this.categoryRepository.findOne({ where: { name: 'موتورها' } });
        if (!category) {
            console.log('⚠️  Category موتورها not found');
            return;
        }
        const motors = await this.motorRepository.find();
        console.log(`📊 Syncing ${motors.length} motors...`);
        for (const motor of motors) {
            const data = {
                'برند': motor.brand,
                'مدل': motor.model,
                'سیستم': motor.system,
                'کشور': motor.country,
                'نسبت‌های مجاز': motor.ratioAllowed,
                'حداقل سرعت': motor.speedMin,
                'حداکثر سرعت': motor.speedMax,
                'حداقل بار نامی': motor.ratedLoadMin,
                'حداکثر بار نامی': motor.ratedLoadMax,
                'حداقل ارتفاع کل': motor.totalRiseMin,
                'حداکثر ارتفاع کل': motor.totalRiseMax,
                'حداقل قطر قرقره': motor.sheaveDiaMinMm,
                'حداکثر قطر قرقره': motor.sheaveDiaMaxMm,
                'حداقل تعداد طناب': motor.ropeCountMin,
                'حداکثر تعداد طناب': motor.ropeCountMax,
                'سازگاری با درایو': motor.driveCompat,
                'توان (کیلووات)': motor.powerKw,
                'قیمت': motor.price,
                'واحد پول': motor.currency,
                'موجودی': motor.stock,
                'یادداشت': motor.notes,
            };
            await this.rowRepository.save({
                categoryId: category.id,
                data,
            });
        }
        console.log(`✅ Synced ${motors.length} motors`);
    }
    async syncSheaves() {
        const category = await this.categoryRepository.findOne({ where: { name: 'قرقره‌ها' } });
        if (!category)
            return;
        const items = await this.sheaveRepository.find();
        console.log(`📊 Syncing ${items.length} sheaves...`);
        for (const item of items) {
            await this.rowRepository.save({
                categoryId: category.id,
                data: {
                    'برند': item.brand || '',
                    'مدل': item.model || '',
                    'قطر': item.diameter || 0,
                    'تعداد شیار': item.grooveCount || 0,
                    'قیمت': item.price || 0,
                    'واحد پول': item.currency || 'IRT',
                    'موجودی': item.stock || 0,
                    'یادداشت': item.notes || '',
                },
            });
        }
        console.log(`✅ Synced ${items.length} sheaves`);
    }
    async syncRopes() {
        const category = await this.categoryRepository.findOne({ where: { name: 'طناب‌ها' } });
        if (!category)
            return;
        const items = await this.ropeRepository.find();
        console.log(`📊 Syncing ${items.length} ropes...`);
        for (const item of items) {
            await this.rowRepository.save({
                categoryId: category.id,
                data: {
                    'برند': item.brand || '',
                    'مدل': item.model || '',
                    'قطر': item.diameter || 0,
                    'نوع': item.type || '',
                    'قیمت هر متر': item.pricePerMeter || 0,
                    'واحد پول': item.currency || 'IRT',
                    'موجودی': item.stock || 0,
                    'یادداشت': item.notes || '',
                },
            });
        }
        console.log(`✅ Synced ${items.length} ropes`);
    }
    async syncLiners() {
        const category = await this.categoryRepository.findOne({ where: { name: 'لاینرها' } });
        if (!category)
            return;
        const items = await this.linerRepository.find();
        console.log(`📊 Syncing ${items.length} liners...`);
        for (const item of items) {
            await this.rowRepository.save({
                categoryId: category.id,
                data: {
                    'برند': item.brand || '',
                    'مدل': item.model || '',
                    'نوع': item.type || '',
                    'جنس': item.material || '',
                    'قیمت': item.price || 0,
                    'واحد پول': item.currency || 'IRT',
                    'موجودی': item.stock || 0,
                    'یادداشت': item.notes || '',
                },
            });
        }
        console.log(`✅ Synced ${items.length} liners`);
    }
    async syncSwitches() {
        const category = await this.categoryRepository.findOne({ where: { name: 'سوئیچ‌ها' } });
        if (!category)
            return;
        const items = await this.switchRepository.find();
        console.log(`📊 Syncing ${items.length} switches...`);
        for (const item of items) {
            await this.rowRepository.save({
                categoryId: category.id,
                data: {
                    'برند': item.brand || '',
                    'مدل': item.model || '',
                    'نوع': item.type || '',
                    'ولتاژ': item.voltage || 0,
                    'جریان': item.current || 0,
                    'قیمت': item.price || 0,
                    'واحد پول': item.currency || 'IRT',
                    'موجودی': item.stock || 0,
                    'یادداشت': item.notes || '',
                },
            });
        }
        console.log(`✅ Synced ${items.length} switches`);
    }
    async syncDrives() {
        const category = await this.categoryRepository.findOne({ where: { name: 'درایوها' } });
        if (!category)
            return;
        const items = await this.driveRepository.find();
        console.log(`📊 Syncing ${items.length} drives...`);
        for (const item of items) {
            await this.rowRepository.save({
                categoryId: category.id,
                data: {
                    'برند': item.brand || '',
                    'مدل': item.model || '',
                    'نوع': item.type || '',
                    'توان': item.power || 0,
                    'ولتاژ': item.voltage || 0,
                    'جریان': item.current || 0,
                    'قیمت': item.price || 0,
                    'واحد پول': item.currency || 'IRT',
                    'موجودی': item.stock || 0,
                    'یادداشت': item.notes || '',
                },
            });
        }
        console.log(`✅ Synced ${items.length} drives`);
    }
};
exports.DataSyncService = DataSyncService;
exports.DataSyncService = DataSyncService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(category_entity_1.Category)),
    __param(1, (0, typeorm_1.InjectRepository)(category_row_entity_1.CategoryRow)),
    __param(2, (0, typeorm_1.InjectRepository)(motor_entity_1.Motor)),
    __param(3, (0, typeorm_1.InjectRepository)(sheave_entity_1.Sheave)),
    __param(4, (0, typeorm_1.InjectRepository)(rope_entity_1.Rope)),
    __param(5, (0, typeorm_1.InjectRepository)(liner_entity_1.Liner)),
    __param(6, (0, typeorm_1.InjectRepository)(switch_entity_1.Switch)),
    __param(7, (0, typeorm_1.InjectRepository)(drive_entity_1.Drive)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository])
], DataSyncService);
//# sourceMappingURL=data-sync.service.js.map