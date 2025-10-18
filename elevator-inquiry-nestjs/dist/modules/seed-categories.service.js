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
exports.SeedCategoriesService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const category_entity_1 = require("../entities/category.entity");
let SeedCategoriesService = class SeedCategoriesService {
    categoryRepository;
    constructor(categoryRepository) {
        this.categoryRepository = categoryRepository;
    }
    async onModuleInit() {
        await this.seedCategories();
    }
    async seedCategories() {
        const categoriesData = [
            {
                name: 'موتورها',
                description: 'مدیریت موتورهای آسانسور',
                columns: [
                    { name: 'برند', type: 'string' },
                    { name: 'مدل', type: 'string' },
                    { name: 'سیستم', type: 'string' },
                    { name: 'کشور', type: 'string' },
                    { name: 'نسبت‌های مجاز', type: 'string' },
                    { name: 'حداقل سرعت', type: 'number' },
                    { name: 'حداکثر سرعت', type: 'number' },
                    { name: 'حداقل بار نامی', type: 'number' },
                    { name: 'حداکثر بار نامی', type: 'number' },
                    { name: 'حداقل ارتفاع کل', type: 'number' },
                    { name: 'حداکثر ارتفاع کل', type: 'number' },
                    { name: 'حداقل قطر قرقره', type: 'number' },
                    { name: 'حداکثر قطر قرقره', type: 'number' },
                    { name: 'حداقل تعداد طناب', type: 'number' },
                    { name: 'حداکثر تعداد طناب', type: 'number' },
                    { name: 'سازگاری با درایو', type: 'string' },
                    { name: 'توان (کیلووات)', type: 'number' },
                    { name: 'قیمت', type: 'number' },
                    { name: 'واحد پول', type: 'string' },
                    { name: 'موجودی', type: 'number' },
                    { name: 'یادداشت', type: 'string' },
                ],
                isActive: true,
            },
            {
                name: 'قرقره‌ها',
                description: 'مدیریت قرقره‌های آسانسور',
                columns: [
                    { name: 'برند', type: 'string' },
                    { name: 'مدل', type: 'string' },
                    { name: 'قطر', type: 'number' },
                    { name: 'تعداد شیار', type: 'number' },
                    { name: 'قیمت', type: 'number' },
                    { name: 'واحد پول', type: 'string' },
                    { name: 'موجودی', type: 'number' },
                    { name: 'یادداشت', type: 'string' },
                ],
                isActive: true,
            },
            {
                name: 'طناب‌ها',
                description: 'مدیریت طناب‌های آسانسور',
                columns: [
                    { name: 'برند', type: 'string' },
                    { name: 'مدل', type: 'string' },
                    { name: 'قطر', type: 'number' },
                    { name: 'نوع', type: 'string' },
                    { name: 'قیمت هر متر', type: 'number' },
                    { name: 'واحد پول', type: 'string' },
                    { name: 'موجودی', type: 'number' },
                    { name: 'یادداشت', type: 'string' },
                ],
                isActive: true,
            },
            {
                name: 'لاینرها',
                description: 'مدیریت لاینرهای آسانسور',
                columns: [
                    { name: 'برند', type: 'string' },
                    { name: 'مدل', type: 'string' },
                    { name: 'نوع', type: 'string' },
                    { name: 'جنس', type: 'string' },
                    { name: 'قیمت', type: 'number' },
                    { name: 'واحد پول', type: 'string' },
                    { name: 'موجودی', type: 'number' },
                    { name: 'یادداشت', type: 'string' },
                ],
                isActive: true,
            },
            {
                name: 'سوئیچ‌ها',
                description: 'مدیریت سوئیچ‌های آسانسور',
                columns: [
                    { name: 'برند', type: 'string' },
                    { name: 'مدل', type: 'string' },
                    { name: 'نوع', type: 'string' },
                    { name: 'ولتاژ', type: 'number' },
                    { name: 'جریان', type: 'number' },
                    { name: 'قیمت', type: 'number' },
                    { name: 'واحد پول', type: 'string' },
                    { name: 'موجودی', type: 'number' },
                    { name: 'یادداشت', type: 'string' },
                ],
                isActive: true,
            },
            {
                name: 'درایوها',
                description: 'مدیریت درایوهای آسانسور',
                columns: [
                    { name: 'برند', type: 'string' },
                    { name: 'مدل', type: 'string' },
                    { name: 'نوع', type: 'string' },
                    { name: 'توان', type: 'number' },
                    { name: 'ولتاژ', type: 'number' },
                    { name: 'جریان', type: 'number' },
                    { name: 'قیمت', type: 'number' },
                    { name: 'واحد پول', type: 'string' },
                    { name: 'موجودی', type: 'number' },
                    { name: 'یادداشت', type: 'string' },
                ],
                isActive: true,
            },
        ];
        for (const categoryData of categoriesData) {
            const existing = await this.categoryRepository.findOne({
                where: { name: categoryData.name },
            });
            if (!existing) {
                const category = this.categoryRepository.create(categoryData);
                await this.categoryRepository.save(category);
                console.log(`✅ Seeded category: ${categoryData.name}`);
            }
            else {
                console.log(`⏭️  Category already exists: ${categoryData.name}`);
            }
        }
    }
};
exports.SeedCategoriesService = SeedCategoriesService;
exports.SeedCategoriesService = SeedCategoriesService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(category_entity_1.Category)),
    __metadata("design:paramtypes", [typeorm_2.Repository])
], SeedCategoriesService);
//# sourceMappingURL=seed-categories.service.js.map