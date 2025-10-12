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
exports.DatabaseConfig = {
    type: 'sqljs',
    location: 'elevator_inquiry.db',
    autoSave: true,
    entities: [user_entity_1.User, motor_entity_1.Motor, sheave_entity_1.Sheave, rope_entity_1.Rope, liner_entity_1.Liner, switch_entity_1.Switch, drive_entity_1.Drive, inquiry_entity_1.Inquiry],
    synchronize: true,
};
//# sourceMappingURL=database.config.js.map