"use strict";
// src/services/rpalogs/rpa-logs.service.ts
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.RpaLogsService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const rpa_log_entity_1 = require("./rpa-log.entity");
let RpaLogsService = class RpaLogsService {
    constructor(connection, rpaLogRepository) {
        this.connection = connection;
        this.rpaLogRepository = rpaLogRepository;
    }
    async saveRpaLog(logEntry) {
        const sql = `
      INSERT INTO "rpa_log_entries" (
        "id", "process_name", "correlation_id", "executed_by", 
        "final_status", "message", "log_level", "context_data",
        "createdAt","updatedAt" 
      ) VALUES (
        rpa_log_entry_seq.nextval, :process_name, :correlation_id, :executed_by, 
        :final_status, :message, :log_level, :context_data,
        CURRENT_TIMESTAMP,CURRENT_TIMESTAMP
      )
    `;
        //const parameters = logEntry;
        const parameters = {
            process_name: logEntry.process_name,
            correlation_id: logEntry.correlation_id,
            executed_by: logEntry.executed_by,
            final_status: logEntry.final_status,
            message: logEntry.message,
            log_level: logEntry.log_level,
            context_data: logEntry.context_data,
            // start_timestamp y end_timestamp YA NO ESTÁN AQUÍ
        };
        const queryRunner = this.connection.createQueryRunner();
        await queryRunner.connect();
        try {
            await queryRunner.startTransaction();
            await queryRunner.query(sql, parameters);
            await queryRunner.commitTransaction();
            console.log(`[RpaLogsService] Log guardado exitosamente mediante SQL Puro. ID: ${logEntry.correlation_id}`);
        }
        catch (error) {
            await queryRunner.rollbackTransaction();
            console.error(`[RpaLogsService] ERROR CRÍTICO SQL (Oracle) al insertar RPA_LOG_ENTRIES:`, error);
            throw error;
        }
        finally {
            await queryRunner.release();
        }
    }
};
exports.RpaLogsService = RpaLogsService;
exports.RpaLogsService = RpaLogsService = __decorate([
    (0, common_1.Injectable)(),
    __param(1, (0, typeorm_1.InjectRepository)(rpa_log_entity_1.RpaLogEntity)),
    __metadata("design:paramtypes", [typeorm_2.Connection,
        typeorm_2.Repository])
], RpaLogsService);
//# sourceMappingURL=rpa-logs.service.js.map