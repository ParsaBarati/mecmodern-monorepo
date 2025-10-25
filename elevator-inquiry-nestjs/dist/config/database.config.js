"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.DatabaseConfig = void 0;
const user_entity_1 = require("../entities/user.entity");
const inquiry_entity_1 = require("../entities/inquiry.entity");
const category_entity_1 = require("../entities/category.entity");
const category_row_entity_1 = require("../entities/category-row.entity");
const formula_entity_1 = require("../entities/formula.entity");
exports.DatabaseConfig = {
    type: 'postgres',
    host: process.env.PG_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT || '5432'),
    username: process.env.USERNAME_PG_DB || 'postgres',
    password: process.env.PASSWORD_PG_DB || '123456',
    database: process.env.DATABASE_PG_DB || 'Elevator',
    entities: [user_entity_1.User, inquiry_entity_1.Inquiry, category_entity_1.Category, category_row_entity_1.CategoryRow, formula_entity_1.Formula],
    synchronize: true,
    dropSchema: false,
    logging: false,
    extra: {
        max: 10,
        idleTimeoutMillis: 30000,
    },
};
//# sourceMappingURL=database.config.js.map