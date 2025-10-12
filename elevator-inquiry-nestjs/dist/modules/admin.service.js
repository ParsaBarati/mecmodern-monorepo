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
const motor_entity_1 = require("../entities/motor.entity");
const sheave_entity_1 = require("../entities/sheave.entity");
const rope_entity_1 = require("../entities/rope.entity");
const liner_entity_1 = require("../entities/liner.entity");
const switch_entity_1 = require("../entities/switch.entity");
const drive_entity_1 = require("../entities/drive.entity");
const inquiry_entity_1 = require("../entities/inquiry.entity");
const user_entity_1 = require("../entities/user.entity");
let AdminService = class AdminService {
    motorRepository;
    sheaveRepository;
    ropeRepository;
    linerRepository;
    switchRepository;
    driveRepository;
    inquiryRepository;
    userRepository;
    constructor(motorRepository, sheaveRepository, ropeRepository, linerRepository, switchRepository, driveRepository, inquiryRepository, userRepository) {
        this.motorRepository = motorRepository;
        this.sheaveRepository = sheaveRepository;
        this.ropeRepository = ropeRepository;
        this.linerRepository = linerRepository;
        this.switchRepository = switchRepository;
        this.driveRepository = driveRepository;
        this.inquiryRepository = inquiryRepository;
        this.userRepository = userRepository;
    }
    async createMotor(motorData) {
        const motor = this.motorRepository.create(motorData);
        return this.motorRepository.save(motor);
    }
    async findAllMotors() {
        return this.motorRepository.find({ where: { isActive: true } });
    }
    async findMotorById(id) {
        return this.motorRepository.findOne({ where: { id, isActive: true } });
    }
    async updateMotor(id, motorData) {
        await this.motorRepository.update(id, motorData);
        return this.findMotorById(id);
    }
    async deleteMotor(id) {
        await this.motorRepository.update(id, { isActive: false });
    }
    async createSheave(sheaveData) {
        const sheave = this.sheaveRepository.create(sheaveData);
        return this.sheaveRepository.save(sheave);
    }
    async findAllSheaves() {
        return this.sheaveRepository.find({ where: { isActive: true } });
    }
    async findSheaveById(id) {
        return this.sheaveRepository.findOne({ where: { id, isActive: true } });
    }
    async updateSheave(id, sheaveData) {
        await this.sheaveRepository.update(id, sheaveData);
        return this.findSheaveById(id);
    }
    async deleteSheave(id) {
        await this.sheaveRepository.update(id, { isActive: false });
    }
    async createRope(ropeData) {
        const rope = this.ropeRepository.create(ropeData);
        return this.ropeRepository.save(rope);
    }
    async findAllRopes() {
        return this.ropeRepository.find({ where: { isActive: true } });
    }
    async findRopeById(id) {
        return this.ropeRepository.findOne({ where: { id, isActive: true } });
    }
    async updateRope(id, ropeData) {
        await this.ropeRepository.update(id, ropeData);
        return this.findRopeById(id);
    }
    async deleteRope(id) {
        await this.ropeRepository.update(id, { isActive: false });
    }
    async createInquiry(inquiryData) {
        const inquiry = this.inquiryRepository.create(inquiryData);
        return this.inquiryRepository.save(inquiry);
    }
    async findAllInquiries() {
        return this.inquiryRepository.find({
            where: { isActive: true },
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
    async createLiner(linerData) {
        const liner = this.linerRepository.create(linerData);
        return this.linerRepository.save(liner);
    }
    async findAllLiners() {
        return this.linerRepository.find({ where: { isActive: true } });
    }
    async findLinerById(id) {
        return this.linerRepository.findOne({ where: { id, isActive: true } });
    }
    async updateLiner(id, linerData) {
        await this.linerRepository.update(id, linerData);
        return this.findLinerById(id);
    }
    async deleteLiner(id) {
        await this.linerRepository.update(id, { isActive: false });
    }
    async createSwitch(switchData) {
        const switchEntity = this.switchRepository.create(switchData);
        return this.switchRepository.save(switchEntity);
    }
    async findAllSwitches() {
        return this.switchRepository.find({ where: { isActive: true } });
    }
    async findSwitchById(id) {
        return this.switchRepository.findOne({ where: { id, isActive: true } });
    }
    async updateSwitch(id, switchData) {
        await this.switchRepository.update(id, switchData);
        return this.findSwitchById(id);
    }
    async deleteSwitch(id) {
        await this.switchRepository.update(id, { isActive: false });
    }
    async createDrive(driveData) {
        const drive = this.driveRepository.create(driveData);
        return this.driveRepository.save(drive);
    }
    async findAllDrives() {
        return this.driveRepository.find({ where: { isActive: true } });
    }
    async findDriveById(id) {
        return this.driveRepository.findOne({ where: { id, isActive: true } });
    }
    async updateDrive(id, driveData) {
        await this.driveRepository.update(id, driveData);
        return this.findDriveById(id);
    }
    async deleteDrive(id) {
        await this.driveRepository.update(id, { isActive: false });
    }
    async getDashboardStats() {
        const [totalMotors, totalUsers, totalInquiries, pendingInquiries] = await Promise.all([
            this.motorRepository.count({ where: { isActive: true } }),
            this.userRepository.count({ where: { isActive: true } }),
            this.inquiryRepository.count(),
            this.inquiryRepository.count({ where: { status: 'pending' } }),
        ]);
        const recentInquiries = await this.inquiryRepository.find({
            order: { createdAt: 'DESC' },
            take: 5,
        });
        return {
            success: true,
            data: {
                totalInquiries,
                pendingInquiries,
                totalUsers,
                totalMotors,
                recentInquiries,
            },
        };
    }
};
exports.AdminService = AdminService;
exports.AdminService = AdminService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(motor_entity_1.Motor)),
    __param(1, (0, typeorm_1.InjectRepository)(sheave_entity_1.Sheave)),
    __param(2, (0, typeorm_1.InjectRepository)(rope_entity_1.Rope)),
    __param(3, (0, typeorm_1.InjectRepository)(liner_entity_1.Liner)),
    __param(4, (0, typeorm_1.InjectRepository)(switch_entity_1.Switch)),
    __param(5, (0, typeorm_1.InjectRepository)(drive_entity_1.Drive)),
    __param(6, (0, typeorm_1.InjectRepository)(inquiry_entity_1.Inquiry)),
    __param(7, (0, typeorm_1.InjectRepository)(user_entity_1.User)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository])
], AdminService);
//# sourceMappingURL=admin.service.js.map