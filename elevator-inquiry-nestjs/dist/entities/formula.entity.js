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
exports.Formula = void 0;
const typeorm_1 = require("typeorm");
let Formula = class Formula {
    id;
    name;
    formula;
    description;
    targetSection;
    targetField;
    variableMappings;
    calculationType;
    isActive;
    priority;
    createdAt;
    updatedAt;
};
exports.Formula = Formula;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)(),
    __metadata("design:type", Number)
], Formula.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.Column)(),
    __metadata("design:type", String)
], Formula.prototype, "name", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'text' }),
    __metadata("design:type", String)
], Formula.prototype, "formula", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'text', nullable: true }),
    __metadata("design:type", String)
], Formula.prototype, "description", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'text',
        comment: 'Target section where formula result will be displayed: accessories, building_info, etc.'
    }),
    __metadata("design:type", String)
], Formula.prototype, "targetSection", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'text',
        nullable: true,
        comment: 'Specific field name in the target section where result will be shown'
    }),
    __metadata("design:type", String)
], Formula.prototype, "targetField", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'simple-json',
        nullable: true,
        comment: 'Mapping of variables used in formula to their sources: {variableName: {source: "userInput"|"category"|"calculated", sourceId: number, sourceField: string}}'
    }),
    __metadata("design:type", Object)
], Formula.prototype, "variableMappings", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'text',
        nullable: true,
        comment: 'Type of calculation: arithmetic, conditional, lookup, aggregate'
    }),
    __metadata("design:type", String)
], Formula.prototype, "calculationType", void 0);
__decorate([
    (0, typeorm_1.Column)({ default: true }),
    __metadata("design:type", Boolean)
], Formula.prototype, "isActive", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'int', default: 0 }),
    __metadata("design:type", Number)
], Formula.prototype, "priority", void 0);
__decorate([
    (0, typeorm_1.CreateDateColumn)(),
    __metadata("design:type", Date)
], Formula.prototype, "createdAt", void 0);
__decorate([
    (0, typeorm_1.UpdateDateColumn)(),
    __metadata("design:type", Date)
], Formula.prototype, "updatedAt", void 0);
exports.Formula = Formula = __decorate([
    (0, typeorm_1.Entity)('formulas')
], Formula);
//# sourceMappingURL=formula.entity.js.map