"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AppModule = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const app_controller_1 = require("./app.controller");
const app_service_1 = require("./app.service");
const auth_module_1 = require("./modules/auth.module");
const admin_module_1 = require("./modules/admin.module");
const public_module_1 = require("./modules/public.module");
const seed_service_1 = require("./modules/seed.service");
const seed_categories_service_1 = require("./modules/seed-categories.service");
const seed_formulas_service_1 = require("./modules/seed-formulas.service");
const cleanup_categories_service_1 = require("./modules/cleanup-categories.service");
const user_entity_1 = require("./entities/user.entity");
const motor_entity_1 = require("./entities/motor.entity");
const sheave_entity_1 = require("./entities/sheave.entity");
const rope_entity_1 = require("./entities/rope.entity");
const liner_entity_1 = require("./entities/liner.entity");
const switch_entity_1 = require("./entities/switch.entity");
const drive_entity_1 = require("./entities/drive.entity");
const inquiry_entity_1 = require("./entities/inquiry.entity");
const category_entity_1 = require("./entities/category.entity");
const category_row_entity_1 = require("./entities/category-row.entity");
const formula_entity_1 = require("./entities/formula.entity");
const lookup_table_entity_1 = require("./entities/lookup-table.entity");
const database_config_1 = require("./config/database.config");
const dynamic_category_module_1 = require("./modules/dynamic-category/dynamic-category.module");
const formula_module_1 = require("./modules/formula.module");
let AppModule = class AppModule {
};
exports.AppModule = AppModule;
exports.AppModule = AppModule = __decorate([
    (0, common_1.Module)({
        imports: [
            typeorm_1.TypeOrmModule.forRoot(database_config_1.DatabaseConfig),
            typeorm_1.TypeOrmModule.forFeature([user_entity_1.User, motor_entity_1.Motor, sheave_entity_1.Sheave, rope_entity_1.Rope, liner_entity_1.Liner, switch_entity_1.Switch, drive_entity_1.Drive, inquiry_entity_1.Inquiry, category_entity_1.Category, category_row_entity_1.CategoryRow, formula_entity_1.Formula, lookup_table_entity_1.LookupTable]),
            auth_module_1.AuthModule,
            admin_module_1.AdminModule,
            public_module_1.PublicModule,
            dynamic_category_module_1.DynamicCategoryModule,
            formula_module_1.FormulaModule,
        ],
        controllers: [app_controller_1.AppController],
        providers: [app_service_1.AppService, seed_service_1.SeedService, seed_categories_service_1.SeedCategoriesService, seed_formulas_service_1.SeedFormulasService, cleanup_categories_service_1.CleanupCategoriesService],
    })
], AppModule);
//# sourceMappingURL=app.module.js.map