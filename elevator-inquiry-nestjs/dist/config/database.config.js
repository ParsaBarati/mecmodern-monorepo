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
    type: 'postgres',
    host: process.env.PG_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT || '5432'),
    username: process.env.USERNAME_PG_DB || 'postgres',
    password: process.env.PASSWORD_PG_DB || '123456',
    database: process.env.DATABASE_PG_DB || 'Elevator',
    entities: [user_entity_1.User, motor_entity_1.Motor, sheave_entity_1.Sheave, rope_entity_1.Rope, liner_entity_1.Liner, switch_entity_1.Switch, drive_entity_1.Drive, inquiry_entity_1.Inquiry, category_entity_1.Category, category_row_entity_1.CategoryRow, formula_entity_1.Formula, lookup_table_entity_1.LookupTable],
    synchronize: true,
    logging: false,
    extra: {
        max: 10,
        idleTimeoutMillis: 30000,
    },
};
//# sourceMappingURL=database.config.js.map