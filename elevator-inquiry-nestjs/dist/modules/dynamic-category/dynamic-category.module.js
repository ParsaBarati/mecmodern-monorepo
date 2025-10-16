"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.DynamicCategoryModule = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const category_entity_1 = require("../../entities/category.entity");
const category_row_entity_1 = require("../../entities/category-row.entity");
const motor_entity_1 = require("../../entities/motor.entity");
const sheave_entity_1 = require("../../entities/sheave.entity");
const rope_entity_1 = require("../../entities/rope.entity");
const liner_entity_1 = require("../../entities/liner.entity");
const switch_entity_1 = require("../../entities/switch.entity");
const drive_entity_1 = require("../../entities/drive.entity");
const dynamic_category_controller_1 = require("./dynamic-category.controller");
const dynamic_category_service_1 = require("./dynamic-category.service");
const cleanup_categories_service_1 = require("../cleanup-categories.service");
const data_sync_service_1 = require("../data-sync.service");
let DynamicCategoryModule = class DynamicCategoryModule {
};
exports.DynamicCategoryModule = DynamicCategoryModule;
exports.DynamicCategoryModule = DynamicCategoryModule = __decorate([
    (0, common_1.Module)({
        imports: [
            typeorm_1.TypeOrmModule.forFeature([category_entity_1.Category, category_row_entity_1.CategoryRow, motor_entity_1.Motor, sheave_entity_1.Sheave, rope_entity_1.Rope, liner_entity_1.Liner, switch_entity_1.Switch, drive_entity_1.Drive]),
        ],
        controllers: [dynamic_category_controller_1.DynamicCategoryController],
        providers: [dynamic_category_service_1.DynamicCategoryService, cleanup_categories_service_1.CleanupCategoriesService, data_sync_service_1.DataSyncService],
        exports: [dynamic_category_service_1.DynamicCategoryService],
    })
], DynamicCategoryModule);
//# sourceMappingURL=dynamic-category.module.js.map