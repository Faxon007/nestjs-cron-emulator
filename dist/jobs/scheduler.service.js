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
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
var SchedulerService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.SchedulerService = void 0;
// src/scheduler/scheduler.service.ts
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const executions_entity_1 = require("../executions/executions.entity");
const execution_log_entity_1 = require("../scheduler/execution-log.entity");
const cron_parser_1 = require("cron-parser");
let SchedulerService = SchedulerService_1 = class SchedulerService {
    constructor(executionRepo, logRepo) {
        this.executionRepo = executionRepo;
        this.logRepo = logRepo;
        this.logger = new common_1.Logger(SchedulerService_1.name);
        // 🔧 Configuración (puede venir del .env)
        this.intervalMs = Number(process.env.SCHEDULER_INTERVAL_MS) || 60000; // cada 30s por defecto
        this.toleranceMs = Number(process.env.SCHEDULER_TOLERANCE_MS) || 60000; // 60s de margen
        this.start();
    }
    start() {
        this.logger.log(` Iniciando Scheduler: intervalo=${this.intervalMs / 1000}s, tolerancia=${this.toleranceMs / 1000}s`);
        setInterval(() => this.runJobs(), this.intervalMs);
    }
    async runJobs() {
        const now = new Date();
        const jobs = await this.executionRepo.find({
            where: { status: 'ACTIVO', startDate: (0, typeorm_2.LessThanOrEqual)(now) },
        });
        this.logger.log(`Jobs activos encontrados: ${jobs.length}`);
        for (const job of jobs) {
            if (this.shouldRunCron(job.cronExpression, now)) {
                this.logger.log(`🟢 Ejecutando job ${job.id} (${job.country})`);
                await this.logRepo.save({
                    EXECUTION_ID: job.id,
                    EXECUTED_AT: now,
                    DETAILS: `Job ejecutado a las ${now.toISOString()}`,
                });
            }
            else {
                this.logger.log(`Job ${job.id} (${job.country}) no aplica en este momento`);
            }
        }
    }
    shouldRunCron(cronExpression, now) {
        try {
            const interval = cron_parser_1.CronExpressionParser.parse(cronExpression);
            const prev = interval.prev().toDate();
            const diff = now.getTime() - prev.getTime();
            this.logger.debug(`Diferencia: ${diff}ms`);
            return diff < this.toleranceMs;
        }
        catch (err) {
            this.logger.error(`Cron inválido: ${cronExpression}`, err);
            return false;
        }
    }
};
exports.SchedulerService = SchedulerService;
exports.SchedulerService = SchedulerService = SchedulerService_1 = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(executions_entity_1.Execution)),
    __param(1, (0, typeorm_1.InjectRepository)(execution_log_entity_1.ExecutionLog)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository])
], SchedulerService);
//# sourceMappingURL=scheduler.service.js.map