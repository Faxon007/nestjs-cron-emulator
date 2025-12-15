"use strict";
// src/services/rpalogs/rpa-log.entity.ts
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
exports.RpaLogEntity = void 0;
const typeorm_1 = require("typeorm");
// Usamos PrimaryColumn, no PrimaryGeneratedColumn, para reflejar que la secuencia se maneja externamente.
// 🔑 Tabla: Minúsculas (ya confirmada)
let RpaLogEntity = class RpaLogEntity {
};
exports.RpaLogEntity = RpaLogEntity;
__decorate([
    (0, typeorm_1.PrimaryColumn)({
        name: 'id',
        type: 'number',
    }),
    __metadata("design:type", Number)
], RpaLogEntity.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'process_name' }),
    __metadata("design:type", String)
], RpaLogEntity.prototype, "process_name", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'correlation_id' }),
    __metadata("design:type", String)
], RpaLogEntity.prototype, "correlation_id", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'executed_by' }),
    __metadata("design:type", String)
], RpaLogEntity.prototype, "executed_by", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'start_timestamp' }) // Asumo que existe en minúsculas
    ,
    __metadata("design:type", String)
], RpaLogEntity.prototype, "start_timestamp", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'end_timestamp' }) // Asumo que existe en minúsculas
    ,
    __metadata("design:type", String)
], RpaLogEntity.prototype, "end_timestamp", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'final_status' }),
    __metadata("design:type", String)
], RpaLogEntity.prototype, "final_status", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'message' }),
    __metadata("design:type", String)
], RpaLogEntity.prototype, "message", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'log_level' }),
    __metadata("design:type", String)
], RpaLogEntity.prototype, "log_level", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'context_data', type: 'clob' }),
    __metadata("design:type", String)
], RpaLogEntity.prototype, "context_data", void 0);
exports.RpaLogEntity = RpaLogEntity = __decorate([
    (0, typeorm_1.Entity)('rpa_log_entries')
], RpaLogEntity);
//# sourceMappingURL=rpa-log.entity.js.map