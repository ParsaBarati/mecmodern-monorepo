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
Object.defineProperty(exports, "__esModule", { value: true });
exports.Motor = void 0;
const typeorm_1 = require("typeorm");
let Motor = class Motor {
    id;
    brand;
    model;
    system;
    country;
    ratioAllowed;
    speedMin;
    speedMax;
    ratedLoadMin;
    ratedLoadMax;
    totalRiseMin;
    totalRiseMax;
    sheaveDiaMinMm;
    sheaveDiaMaxMm;
    ropeCountMin;
    ropeCountMax;
    driveCompat;
    powerKw;
    price;
    currency;
    stock;
    notes;
    isActive;
    createdAt;
    updatedAt;
};
exports.Motor = Motor;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)(),
    __metadata("design:type", Number)
], Motor.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.Column)(),
    __metadata("design:type", String)
], Motor.prototype, "brand", void 0);
__decorate([
    (0, typeorm_1.Column)(),
    __metadata("design:type", String)
], Motor.prototype, "model", void 0);
__decorate([
    (0, typeorm_1.Column)(),
    __metadata("design:type", String)
], Motor.prototype, "system", void 0);
__decorate([
    (0, typeorm_1.Column)({ nullable: true }),
    __metadata("design:type", String)
], Motor.prototype, "country", void 0);
__decorate([
    (0, typeorm_1.Column)({ nullable: true }),
    __metadata("design:type", String)
], Motor.prototype, "ratioAllowed", void 0);
__decorate([
    (0, typeorm_1.Column)('decimal', { precision: 3, scale: 1 }),
    __metadata("design:type", Number)
], Motor.prototype, "speedMin", void 0);
__decorate([
    (0, typeorm_1.Column)('decimal', { precision: 3, scale: 1 }),
    __metadata("design:type", Number)
], Motor.prototype, "speedMax", void 0);
__decorate([
    (0, typeorm_1.Column)('int', { nullable: true }),
    __metadata("design:type", Number)
], Motor.prototype, "ratedLoadMin", void 0);
__decorate([
    (0, typeorm_1.Column)('int', { nullable: true }),
    __metadata("design:type", Number)
], Motor.prototype, "ratedLoadMax", void 0);
__decorate([
    (0, typeorm_1.Column)('int', { nullable: true }),
    __metadata("design:type", Number)
], Motor.prototype, "totalRiseMin", void 0);
__decorate([
    (0, typeorm_1.Column)('int', { nullable: true }),
    __metadata("design:type", Number)
], Motor.prototype, "totalRiseMax", void 0);
__decorate([
    (0, typeorm_1.Column)('int', { nullable: true }),
    __metadata("design:type", Number)
], Motor.prototype, "sheaveDiaMinMm", void 0);
__decorate([
    (0, typeorm_1.Column)('int', { nullable: true }),
    __metadata("design:type", Number)
], Motor.prototype, "sheaveDiaMaxMm", void 0);
__decorate([
    (0, typeorm_1.Column)('int', { nullable: true }),
    __metadata("design:type", Number)
], Motor.prototype, "ropeCountMin", void 0);
__decorate([
    (0, typeorm_1.Column)('int', { nullable: true }),
    __metadata("design:type", Number)
], Motor.prototype, "ropeCountMax", void 0);
__decorate([
    (0, typeorm_1.Column)({ nullable: true }),
    __metadata("design:type", String)
], Motor.prototype, "driveCompat", void 0);
__decorate([
    (0, typeorm_1.Column)('decimal', { precision: 5, scale: 1 }),
    __metadata("design:type", Number)
], Motor.prototype, "powerKw", void 0);
__decorate([
    (0, typeorm_1.Column)('bigint'),
    __metadata("design:type", Number)
], Motor.prototype, "price", void 0);
__decorate([
    (0, typeorm_1.Column)({ default: 'IRT' }),
    __metadata("design:type", String)
], Motor.prototype, "currency", void 0);
__decorate([
    (0, typeorm_1.Column)('int', { default: 0 }),
    __metadata("design:type", Number)
], Motor.prototype, "stock", void 0);
__decorate([
    (0, typeorm_1.Column)({ nullable: true }),
    __metadata("design:type", String)
], Motor.prototype, "notes", void 0);
__decorate([
    (0, typeorm_1.Column)({ default: true }),
    __metadata("design:type", Boolean)
], Motor.prototype, "isActive", void 0);
__decorate([
    (0, typeorm_1.CreateDateColumn)(),
    __metadata("design:type", Date)
], Motor.prototype, "createdAt", void 0);
__decorate([
    (0, typeorm_1.UpdateDateColumn)(),
    __metadata("design:type", Date)
], Motor.prototype, "updatedAt", void 0);
exports.Motor = Motor = __decorate([
    (0, typeorm_1.Entity)('motors')
], Motor);
//# sourceMappingURL=motor.entity.js.map