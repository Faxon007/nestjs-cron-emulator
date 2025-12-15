"use strict";
// src/jobs/scheduler.service.ts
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
var SchedulerService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.SchedulerService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
// 🔑 Cambio: Usamos 'Connection' e inyectamos la conexión principal
const typeorm_2 = require("typeorm");
const uuid_1 = require("uuid");
const cron_parser_1 = require("cron-parser");
const executions_entity_1 = require("../executions/executions.entity");
const execution_log_entity_1 = require("../scheduler/execution-log.entity");
const custom_logger_service_1 = require("../common/logger/custom-logger.service");
const logs_accumulator_service_1 = require("../common/logs-accumulator/logs-accumulator.service");
const rpa_logs_service_1 = require("../services/rpalogs/rpa-logs.service");
let SchedulerService = SchedulerService_1 = class SchedulerService {
    constructor(
    // 🔑 Nueva Inyección: El objeto de Conexión
    connection, executionRepo, logRepo, logsAccumulator, rpaLogsService, customLogger) {
        this.connection = connection;
        this.executionRepo = executionRepo;
        this.logRepo = logRepo;
        this.logsAccumulator = logsAccumulator;
        this.rpaLogsService = rpaLogsService;
        this.customLogger = customLogger;
        this.logger = new common_1.Logger(SchedulerService_1.name);
        this.intervalMs = Number(process.env.SCHEDULER_INTERVAL_MS) || 60000;
        this.toleranceMs = Number(process.env.SCHEDULER_TOLERANCE_MS) || 60000;
        this.intervalId = null;
    }
    async onModuleInit() {
        this.logger.log('Hook OnModuleInit ejecutado. Iniciando el proceso de scheduling.');
        this.start();
    }
    start() {
        this.logger.log(`Iniciando Scheduler: intervalo=${this.intervalMs / 1000}s (1 minuto), tolerancia=${this.toleranceMs / 1000}s`);
        this.runJobs();
        if (this.intervalId) {
            clearInterval(this.intervalId);
        }
        this.intervalId = setInterval(() => this.runJobs(), this.intervalMs);
        this.logger.log('Intervalo programado para ejecuciones futuras.');
    }
    async runJobs() {
        this.logger.log(`[Scheduler Run] Ejecutando chequeo de jobs en ${new Date().toISOString()}`);
        const now = new Date();
        // 🛑 Eliminamos: const entityManager = getManager();
        try {
            const jobs = await this.executionRepo.find({
                where: { status: 'ACTIVO', startDate: (0, typeorm_2.LessThanOrEqual)(now) },
            });
            this.logger.log(`[Scheduler Run] Registros de Execution Activos encontrados: ${jobs.length}`);
            for (const job of jobs) {
                this.logger.debug(`[CRON Check] Intentando validar job ${job.id} con CRON: ${job.cronExpression}`);
                if (this.shouldRunCron(job.cronExpression, now)) {
                    const correlationId = (0, uuid_1.v4)();
                    const startTime = new Date();
                    const jobProcessName = `RPA_JOB_${job.id}`;
                    const executedBy = 'SCHEDULER';
                    this.customLogger.log(`[${correlationId}] Ejecutando job ${job.id} (${job.country}). CRON: ${job.cronExpression}`, jobProcessName);
                    // 🔑 Cambio: Usamos this.connection.createQueryRunner()
                    const queryRunner = this.connection.createQueryRunner();
                    await queryRunner.connect();
                    await queryRunner.startTransaction();
                    try {
                        await queryRunner.manager.getRepository(execution_log_entity_1.ExecutionLog).insert({
                            EXECUTION_ID: job.id,
                            EXECUTED_AT: now,
                            DETAILS: `Job ejecutado a las ${now.toISOString()}`,
                        });
                        await queryRunner.commitTransaction();
                        this.customLogger.log(`[${correlationId}] Registro en ExecutionLog guardado (Commit OK). Proceso finalizado con éxito.`, jobProcessName);
                    }
                    catch (error) {
                        await queryRunner.rollbackTransaction();
                        const err = error instanceof Error ? error : new Error(String(error));
                        this.customLogger.error(`[${correlationId}] ERROR CRÍTICO AL GUARDAR ExecutionLog (ROLLBACK): ${err.message}`, err.stack, jobProcessName);
                    }
                    finally {
                        await queryRunner.release();
                        const endTime = new Date();
                        const logs = this.logsAccumulator.getAndClearLogs(correlationId);
                        await this.saveFinalRpaLog(correlationId, startTime, endTime, executedBy, jobProcessName, logs);
                    }
                }
                else {
                    this.logger.log(`[Scheduler Run] Job ${job.id} (${job.country}) no aplica en este momento según CRON: ${job.cronExpression}.`);
                }
            }
        }
        catch (dbError) {
            const errorMessage = dbError instanceof Error ? dbError.stack : String(dbError);
            this.logger.error('FATAL: Error al acceder a la base de datos. Revise la conexión o el esquema.', errorMessage);
        }
    }
    // ... (El resto de los métodos se mantienen igual)
    shouldRunCron(cronExpression, now) {
        try {
            const interval = cron_parser_1.CronExpressionParser.parse(cronExpression);
            const prev = interval.prev().toDate();
            const diff = now.getTime() - prev.getTime();
            this.logger.debug(`[CRON Check] Job: Diferencia: ${diff}ms, Tolerancia: ${this.toleranceMs}ms`);
            return diff < this.toleranceMs;
        }
        catch (err) {
            this.logger.error(`[CRON Check] Cron inválido: ${cronExpression}`, err);
            return false;
        }
    }
    async saveFinalRpaLog(correlationId, startTime, endTime, executedBy, processName, logs) {
        const finalStatus = this.determineFinalStatus(logs);
        const logEntry = {
            process_name: processName,
            correlation_id: correlationId,
            executed_by: executedBy,
            start_timestamp: startTime.toISOString(),
            end_timestamp: endTime.toISOString(),
            final_status: finalStatus,
            message: logs.length > 0 ? (logs[logs.length - 1].msg || finalStatus) : finalStatus,
            log_level: logs.length > 0 ? this.getLevelName(logs[0].level) : 'INFO',
            context_data: JSON.stringify(logs),
        };
        await this.rpaLogsService.saveRpaLog(logEntry)
            .catch(error => this.logger.error(`[Persistencia] Fallo al guardar log final ${correlationId}: ${error.message}`));
    }
    determineFinalStatus(logs) {
        if (logs.some(log => log.level && log.level >= 50)) {
            return 'FAILED';
        }
        return 'SUCCESS';
    }
    getLevelName(level) {
        const levelMap = {
            10: 'TRACE', 20: 'DEBUG', 30: 'INFO',
            40: 'WARN', 50: 'ERROR', 60: 'FATAL'
        };
        return levelMap[level] || 'INFO';
    }
};
exports.SchedulerService = SchedulerService;
exports.SchedulerService = SchedulerService = SchedulerService_1 = __decorate([
    (0, common_1.Injectable)(),
    __param(1, (0, typeorm_1.InjectRepository)(executions_entity_1.Execution)),
    __param(2, (0, typeorm_1.InjectRepository)(execution_log_entity_1.ExecutionLog)),
    __metadata("design:paramtypes", [typeorm_2.Connection,
        typeorm_2.Repository,
        typeorm_2.Repository,
        logs_accumulator_service_1.LogsAccumulatorService,
        rpa_logs_service_1.RpaLogsService,
        custom_logger_service_1.CustomLogger])
], SchedulerService);
//# sourceMappingURL=scheduler.service.js.map