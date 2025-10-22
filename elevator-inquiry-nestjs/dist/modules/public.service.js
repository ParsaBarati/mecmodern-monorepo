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
exports.PublicService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const motor_entity_1 = require("../entities/motor.entity");
const sheave_entity_1 = require("../entities/sheave.entity");
const rope_entity_1 = require("../entities/rope.entity");
const liner_entity_1 = require("../entities/liner.entity");
const switch_entity_1 = require("../entities/switch.entity");
const drive_entity_1 = require("../entities/drive.entity");
const inquiry_entity_1 = require("../entities/inquiry.entity");
const category_entity_1 = require("../entities/category.entity");
const category_row_entity_1 = require("../entities/category-row.entity");
let PublicService = class PublicService {
    motorRepository;
    sheaveRepository;
    ropeRepository;
    linerRepository;
    switchRepository;
    driveRepository;
    inquiryRepository;
    categoryRepository;
    categoryRowRepository;
    constructor(motorRepository, sheaveRepository, ropeRepository, linerRepository, switchRepository, driveRepository, inquiryRepository, categoryRepository, categoryRowRepository) {
        this.motorRepository = motorRepository;
        this.sheaveRepository = sheaveRepository;
        this.ropeRepository = ropeRepository;
        this.linerRepository = linerRepository;
        this.switchRepository = switchRepository;
        this.driveRepository = driveRepository;
        this.inquiryRepository = inquiryRepository;
        this.categoryRepository = categoryRepository;
        this.categoryRowRepository = categoryRowRepository;
    }
    async getCatalog() {
        const [sheaves, ropes, liners, switches, drives] = await Promise.all([
            this.sheaveRepository.find({ where: { isActive: true } }),
            this.ropeRepository.find({ where: { isActive: true } }),
            this.linerRepository.find({ where: { isActive: true } }),
            this.switchRepository.find({ where: { isActive: true } }),
            this.driveRepository.find({ where: { isActive: true } }),
        ]);
        const motorCategory = await this.categoryRepository.findOne({
            where: { name: 'موتور' }
        });
        let motors = [];
        if (motorCategory) {
            const motorRows = await this.categoryRowRepository.find({
                where: { categoryId: motorCategory.id }
            });
            console.log(`📊 Loading motors from admin category: ${motorRows.length} motors found`);
            motors = motorRows.map(row => {
                const data = row.data;
                let systemValue = data['سیستم'] || data['نوع'] || data['system'] || '';
                if (systemValue === 'گیربکس' || systemValue.toLowerCase().includes('gear') && !systemValue.toLowerCase().includes('gearless')) {
                    systemValue = 'geared';
                }
                else if (systemValue === 'گیرلس' || systemValue.toLowerCase().includes('gearless')) {
                    systemValue = 'gearless';
                }
                const capacityPersonValue = parseInt(data['ظرفیت نفر'] || data['ظرفیت نفر '] || data['capacityPerson'] || data['capacity']) || null;
                return {
                    id: row.id,
                    brand: data['برند'] || data['brand'],
                    model: data['مدل'] || data['model'],
                    system: systemValue,
                    country: data['کشور'] || data['country'],
                    capacityPerson: capacityPersonValue,
                    ratioAllowed: data['نسبت‌های مجاز'] || data['ratioAllowed'],
                    speed: parseFloat(data['سرعت '] || data['سرعت'] || data['speed']) || null,
                    speedMin: parseFloat(data['حداقل سرعت'] || data['speedMin'] || data['سرعت '] || data['سرعت']) || 0,
                    speedMax: parseFloat(data['حداکثر سرعت'] || data['speedMax'] || data['سرعت '] || data['سرعت']) || 0,
                    ratedLoadMin: parseInt(data['حداقل بار نامی'] || data['ratedLoadMin'] || data['ظرفیت وزن'] || data['ظرفیت وزن '] || data['ظرفیت وزن (کیلوگرم)']) || 0,
                    ratedLoadMax: parseInt(data['حداکثر بار نامی'] || data['ratedLoadMax'] || data['ظرفیت وزن'] || data['ظرفیت وزن '] || data['ظرفیت وزن (کیلوگرم)']) || 0,
                    totalRiseMin: parseInt(data['حداقل ارتفاع کل'] || data['totalRiseMin']) || 0,
                    totalRiseMax: parseInt(data['حداکثر ارتفاع کل'] || data['totalRiseMax']) || 0,
                    sheaveDiaMinMm: parseInt(data['حداقل قطر قرقره'] || data['sheaveDiaMinMm']) || 0,
                    sheaveDiaMaxMm: parseInt(data['حداکثر قطر قرقره'] || data['sheaveDiaMaxMm']) || 0,
                    ropeCountMin: parseInt(data['حداقل تعداد طناب'] || data['ropeCountMin']) || 0,
                    ropeCountMax: parseInt(data['حداکثر تعداد طناب'] || data['ropeCountMax']) || 0,
                    driveCompat: data['سازگاری با درایو'] || data['driveCompat'],
                    powerKw: parseFloat(data['توان (کیلووات)'] || data['توان (کیلووات) '] || data['powerKw']) || 0,
                    price: parseInt(data['قیمت'] || data['قیمت '] || data['قیمت (ریال)']) || 0,
                    currency: data['واحد پول'] || data['واحد پول '] || data['currency'] || 'ریال',
                    stock: parseInt(data['موجودی'] || data['موجودی '] || data['stock']) || 0,
                    notes: data['یادداشت'] || data['notes'] || '',
                    isActive: true,
                };
            });
            console.log(`✅ Motors loaded from admin category. Total: ${motors.length}`);
        }
        else {
            console.warn('⚠️ Category "موتورها" not found in database!');
        }
        return {
            motors: motors,
            sheaves,
            ropes,
            liners,
            switches,
            drives,
        };
    }
    async submitInquiry(inquiryData) {
        const inquiry = this.inquiryRepository.create({
            formData: JSON.stringify(inquiryData),
            buildingName: inquiryData.buildingName || inquiryData.building_name || 'بدون نام',
            contactName: inquiryData.contactName || inquiryData.contact_name || null,
            contactPhone: inquiryData.contactPhone || inquiryData.contact_phone || null,
            contactEmail: inquiryData.contactEmail || inquiryData.contact_email || null,
            status: 'pending',
            isActive: true,
        });
        return this.inquiryRepository.save(inquiry);
    }
};
exports.PublicService = PublicService;
exports.PublicService = PublicService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(motor_entity_1.Motor)),
    __param(1, (0, typeorm_1.InjectRepository)(sheave_entity_1.Sheave)),
    __param(2, (0, typeorm_1.InjectRepository)(rope_entity_1.Rope)),
    __param(3, (0, typeorm_1.InjectRepository)(liner_entity_1.Liner)),
    __param(4, (0, typeorm_1.InjectRepository)(switch_entity_1.Switch)),
    __param(5, (0, typeorm_1.InjectRepository)(drive_entity_1.Drive)),
    __param(6, (0, typeorm_1.InjectRepository)(inquiry_entity_1.Inquiry)),
    __param(7, (0, typeorm_1.InjectRepository)(category_entity_1.Category)),
    __param(8, (0, typeorm_1.InjectRepository)(category_row_entity_1.CategoryRow)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository])
], PublicService);
//# sourceMappingURL=public.service.js.map