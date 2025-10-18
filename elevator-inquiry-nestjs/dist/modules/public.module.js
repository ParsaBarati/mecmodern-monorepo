"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.PublicModule = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const motor_entity_1 = require("../entities/motor.entity");
const sheave_entity_1 = require("../entities/sheave.entity");
const rope_entity_1 = require("../entities/rope.entity");
const liner_entity_1 = require("../entities/liner.entity");
const switch_entity_1 = require("../entities/switch.entity");
const drive_entity_1 = require("../entities/drive.entity");
const inquiry_entity_1 = require("../entities/inquiry.entity");
const category_entity_1 = require("../entities/category.entity");
const category_row_entity_1 = require("../entities/category-row.entity");
const public_service_1 = require("./public.service");
const public_controller_1 = require("./public.controller");
const public_category_controller_1 = require("./public-category.controller");
const dynamic_category_module_1 = require("./dynamic-category/dynamic-category.module");
let PublicModule = class PublicModule {
};
exports.PublicModule = PublicModule;
exports.PublicModule = PublicModule = __decorate([
    (0, common_1.Module)({
        imports: [
            typeorm_1.TypeOrmModule.forFeature([motor_entity_1.Motor, sheave_entity_1.Sheave, rope_entity_1.Rope, liner_entity_1.Liner, switch_entity_1.Switch, drive_entity_1.Drive, inquiry_entity_1.Inquiry, category_entity_1.Category, category_row_entity_1.CategoryRow]),
            dynamic_category_module_1.DynamicCategoryModule,
        ],
        providers: [public_service_1.PublicService],
        controllers: [public_controller_1.PublicController, public_category_controller_1.PublicCategoryController],
    })
], PublicModule);
//# sourceMappingURL=public.module.js.map