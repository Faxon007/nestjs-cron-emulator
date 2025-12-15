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
exports.RpaLogInterceptor = void 0;
const common_1 = require("@nestjs/common");
const operators_1 = require("rxjs/operators");
const uuid_1 = require("uuid");
const logs_accumulator_service_1 = require("../logs-accumulator/logs-accumulator.service");
const rpa_logs_service_1 = require("../../services/rpalogs/rpa-logs.service");
let RpaLogInterceptor = class RpaLogInterceptor {
    // 💡 Inyección del nuevo servicio
    constructor(logsAccumulator, rpaLogsService) {
        this.logsAccumulator = logsAccumulator;
        this.rpaLogsService = rpaLogsService;
    }
    intercept(context, next) {
        const correlationId = (0, uuid_1.v4)();
        const startTime = new Date();
        const request = context.switchToHttp().getRequest();
        // Adjuntar Correlation ID a la request
        request.correlationId = correlationId;
        return next.handle().pipe((0, operators_1.finalize)(async () => {
            const endTime = new Date();
            const logs = this.logsAccumulator.getAndClearLogs(correlationId);
            const processName = request.route?.path || 'API_EXECUTION';
            const executedBy = this.extractUser(request);
            const finalStatus = this.determineFinalStatus(logs);
            const logEntry = this.buildLogEntry(correlationId, startTime, endTime, executedBy, finalStatus, processName, logs);
            // 💡 LLAMADA AL NUEVO SERVICIO PARA GUARDAR EN ORACLE
            try {
                await this.rpaLogsService.saveRpaLog(logEntry);
            }
            catch (error) {
                // Manejo de errores de la BBDD
                console.error(`Fallo crítico al guardar log ${correlationId} en DB:`, error);
            }
        }));
    }
    // ... (Los métodos determineFinalStatus, extractUser, buildLogEntry, y getLevelName se mantienen iguales) ...
    determineFinalStatus(logs) {
        if (logs.some(log => log.level && log.level >= 50)) {
            return 'FAILED';
        }
        return 'SUCCESS';
    }
    extractUser(request) {
        return request.user?.username || 'System';
    }
    buildLogEntry(correlationId, startTime, endTime, executedBy, finalStatus, processName, logs) {
        const message = logs.length > 0 ? (logs[logs.length - 1].msg || finalStatus) : finalStatus;
        const logLevel = logs.length > 0 ? this.getLevelName(logs[0].level) : 'INFO';
        return {
            process_name: processName,
            correlation_id: correlationId,
            executed_by: executedBy,
            start_timestamp: startTime.toISOString(),
            end_timestamp: endTime.toISOString(),
            final_status: finalStatus,
            message: message,
            log_level: logLevel,
            context_data: JSON.stringify(logs),
        };
    }
    getLevelName(level) {
        const levelMap = {
            10: 'TRACE', 20: 'DEBUG', 30: 'INFO',
            40: 'WARN', 50: 'ERROR', 60: 'FATAL'
        };
        return levelMap[level] || 'INFO';
    }
};
exports.RpaLogInterceptor = RpaLogInterceptor;
exports.RpaLogInterceptor = RpaLogInterceptor = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [logs_accumulator_service_1.LogsAccumulatorService,
        rpa_logs_service_1.RpaLogsService])
], RpaLogInterceptor);
//# sourceMappingURL=rpa-log.interceptor.js.map