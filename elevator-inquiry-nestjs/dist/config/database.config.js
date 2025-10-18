"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.DatabaseConfig = void 0;
const user_entity_1 = require("../entities/user.entity");
const motor_entity_1 = require("../entities/motor.entity");
const sheave_entity_1 = require("../entities/sheave.entity");
const rope_entity_1 = require("../entities/rope.entity");
const liner_entity_1 = require("../entities/liner.entity");
const switch_entity_1 = require("../entities/switch.entity");
const drive_entity_1 = require("../entities/drive.entity");
const inquiry_entity_1 = require("../entities/inquiry.entity");
const category_entity_1 = require("../entities/category.entity");
const category_row_entity_1 = require("../entities/category-row.entity");
const formula_entity_1 = require("../entities/formula.entity");
const lookup_table_entity_1 = require("../entities/lookup-table.entity");
exports.DatabaseConfig = {
    type: 'sqljs',
    location: 'elevator_inquiry.db',
    autoSave: true,
    entities: [user_entity_1.User, motor_entity_1.Motor, sheave_entity_1.Sheave, rope_entity_1.Rope, liner_entity_1.Liner, switch_entity_1.Switch, drive_entity_1.Drive, inquiry_entity_1.Inquiry, category_entity_1.Category, category_row_entity_1.CategoryRow, formula_entity_1.Formula, lookup_table_entity_1.LookupTable],
    synchronize: true,
};
//# sourceMappingURL=database.config.js.map