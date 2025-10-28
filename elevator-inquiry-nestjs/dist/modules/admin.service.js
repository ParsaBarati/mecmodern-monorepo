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
exports.AdminService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const bcrypt = require("bcryptjs");
const inquiry_entity_1 = require("../entities/inquiry.entity");
const user_entity_1 = require("../entities/user.entity");
let AdminService = class AdminService {
    inquiryRepository;
    userRepository;
    constructor(inquiryRepository, userRepository) {
        this.inquiryRepository = inquiryRepository;
        this.userRepository = userRepository;
    }
    async createInquiry(inquiryData) {
        const inquiry = this.inquiryRepository.create(inquiryData);
        return this.inquiryRepository.save(inquiry);
    }
    async findAllInquiries() {
        return this.inquiryRepository.find({
            order: { createdAt: 'DESC' }
        });
    }
    async findInquiryById(id) {
        return this.inquiryRepository.findOne({ where: { id, isActive: true } });
    }
    async updateInquiry(id, inquiryData) {
        await this.inquiryRepository.update(id, inquiryData);
        return this.findInquiryById(id);
    }
    async deleteInquiry(id) {
        await this.inquiryRepository.update(id, { isActive: false });
    }
    async findAllUsers() {
        return this.userRepository.find({
            order: { createdAt: 'DESC' }
        });
    }
    async findUserById(id) {
        return this.userRepository.findOne({ where: { id } });
    }
    async createUser(userData) {
        if (userData.password) {
            userData.password = await bcrypt.hash(userData.password, 10);
        }
        const user = this.userRepository.create(userData);
        return this.userRepository.save(user);
    }
    async updateUser(id, userData) {
        if (userData.password) {
            userData.password = await bcrypt.hash(userData.password, 10);
        }
        await this.userRepository.update(id, userData);
        return this.findUserById(id);
    }
    async toggleUserStatus(id) {
        const user = await this.findUserById(id);
        if (user) {
            user.isActive = !user.isActive;
            await this.userRepository.save(user);
        }
        return user;
    }
    async getDashboardStats() {
        const [totalUsers, totalInquiries, pendingInquiries] = await Promise.all([
            this.userRepository.count({ where: { isActive: true } }),
            this.inquiryRepository.count(),
            this.inquiryRepository.count({ where: { status: 'pending' } }),
        ]);
        const recentInquiries = await this.inquiryRepository.find({
            order: { createdAt: 'DESC' },
            take: 5,
            relations: ['user'],
        });
        const monthlyInquiries = await this.getMonthlyInquiries();
        return {
            success: true,
            data: {
                totalInquiries,
                pendingInquiries,
                totalUsers,
                recentInquiries,
                monthlyInquiries,
            },
        };
    }
    async getMonthlyInquiries() {
        const dailyData = [];
        const today = new Date();
        console.log('🗓️  Current server date:', {
            gregorian: today.toISOString().split('T')[0],
            persian: today.toLocaleDateString('fa-IR'),
        });
        for (let i = 6; i >= 0; i--) {
            const targetDate = new Date();
            targetDate.setDate(targetDate.getDate() - i);
            targetDate.setHours(0, 0, 0, 0);
            const endOfDay = new Date(targetDate);
            endOfDay.setHours(23, 59, 59, 999);
            const count = await this.inquiryRepository
                .createQueryBuilder('inquiry')
                .where('inquiry.createdAt >= :start', { start: targetDate })
                .andWhere('inquiry.createdAt <= :end', { end: endOfDay })
                .getCount();
            const fullDayName = targetDate.toLocaleDateString('fa-IR', { weekday: 'long' });
            const dayNumber = targetDate.toLocaleDateString('fa-IR', { day: 'numeric', month: 'numeric' });
            const dayNameMap = {
                'شنبه': 'شنبه',
                'یکشنبه': 'یک‌شنبه',
                'دوشنبه': 'دوشنبه',
                'سه‌شنبه': 'سه‌شنبه',
                'چهارشنبه': 'چهارشنبه',
                'پنجشنبه': 'پنج‌شنبه',
                'جمعه': 'جمعه',
            };
            const label = dayNameMap[fullDayName] || fullDayName;
            console.log(`📅 Day ${i} days ago:`, {
                gregorianDate: targetDate.toISOString().split('T')[0],
                persianDay: label,
                count: count,
            });
            dailyData.push({
                name: label,
                inquiries: count,
            });
        }
        console.log('📊 Final daily data:', dailyData);
        return dailyData;
    }
};
exports.AdminService = AdminService;
exports.AdminService = AdminService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(inquiry_entity_1.Inquiry)),
    __param(1, (0, typeorm_1.InjectRepository)(user_entity_1.User)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository])
], AdminService);
//# sourceMappingURL=admin.service.js.map