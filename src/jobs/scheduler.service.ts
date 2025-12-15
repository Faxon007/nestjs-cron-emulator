// src/jobs/scheduler.service.ts

import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
// 🔑 Cambio: Usamos 'Connection' e inyectamos la conexión principal
import { Repository, LessThanOrEqual, Connection } from 'typeorm'; 

import { v4 } from 'uuid';
import { CronExpressionParser } from 'cron-parser';

import { Execution } from '../executions/executions.entity';
import { ExecutionLog } from '../scheduler/execution-log.entity';

import { CustomLogger } from '../common/logger/custom-logger.service'; 
import { LogsAccumulatorService } from '../common/logs-accumulator/logs-accumulator.service'; 
import { RpaLogsService } from '../services/rpalogs/rpa-logs.service'; 


@Injectable()
export class SchedulerService implements OnModuleInit {
    private readonly logger = new Logger(SchedulerService.name);

    private readonly intervalMs = Number(process.env.SCHEDULER_INTERVAL_MS) || 60000;
    private readonly toleranceMs = Number(process.env.SCHEDULER_TOLERANCE_MS) || 60000;

    private intervalId: NodeJS.Timeout | null = null; 

    constructor(
        // 🔑 Nueva Inyección: El objeto de Conexión
        private readonly connection: Connection,

        @InjectRepository(Execution)
        private readonly executionRepo: Repository<Execution>,
        @InjectRepository(ExecutionLog)
        private readonly logRepo: Repository<ExecutionLog>,
        
        private readonly logsAccumulator: LogsAccumulatorService,
        private readonly rpaLogsService: RpaLogsService,
        private readonly customLogger: CustomLogger,
    ) {}

    async onModuleInit() {
        this.logger.log('Hook OnModuleInit ejecutado. Iniciando el proceso de scheduling.');
        this.start();
    }

    private start() {
        this.logger.log(
            `Iniciando Scheduler: intervalo=${this.intervalMs / 1000}s (1 minuto), tolerancia=${this.toleranceMs / 1000}s`,
        );
        
        this.runJobs(); 
        
        if (this.intervalId) {
            clearInterval(this.intervalId);
        }
        this.intervalId = setInterval(() => this.runJobs(), this.intervalMs);
        this.logger.log('Intervalo programado para ejecuciones futuras.');
    }

    private async runJobs() {
        this.logger.log(`[Scheduler Run] Ejecutando chequeo de jobs en ${new Date().toISOString()}`);
        
        const now = new Date();
        // 🛑 Eliminamos: const entityManager = getManager();
        
        try {
            const jobs = await this.executionRepo.find({
                where: { status: 'ACTIVO', startDate: LessThanOrEqual(now) },
            });
    
            this.logger.log(`[Scheduler Run] Registros de Execution Activos encontrados: ${jobs.length}`);
    
            for (const job of jobs) {
                
                this.logger.debug(`[CRON Check] Intentando validar job ${job.id} con CRON: ${job.cronExpression}`);
                
                if (this.shouldRunCron(job.cronExpression!, now)) {
                    
                    const correlationId = v4();
                    const startTime = new Date();
                    const jobProcessName = `RPA_JOB_${job.id}`;
                    const executedBy = 'SCHEDULER'; 
    
                    this.customLogger.log(`[${correlationId}] Ejecutando job ${job.id} (${job.country}). CRON: ${job.cronExpression}`, jobProcessName);
    
                    // 🔑 Cambio: Usamos this.connection.createQueryRunner()
                    const queryRunner = this.connection.createQueryRunner(); 
                    await queryRunner.connect();
                    await queryRunner.startTransaction();

                    try {
                        
                        await queryRunner.manager.getRepository(ExecutionLog).insert({
                            EXECUTION_ID: job.id,
                            EXECUTED_AT: now,
                            DETAILS: `Job ejecutado a las ${now.toISOString()}`,
                        });
                        
                        await queryRunner.commitTransaction(); 
                        
                        this.customLogger.log(`[${correlationId}] Registro en ExecutionLog guardado (Commit OK). Proceso finalizado con éxito.`, jobProcessName);
                        
                    } catch (error) {
                        await queryRunner.rollbackTransaction(); 
                        
                        const err = error instanceof Error ? error : new Error(String(error));
                        this.customLogger.error(`[${correlationId}] ERROR CRÍTICO AL GUARDAR ExecutionLog (ROLLBACK): ${err.message}`, err.stack, jobProcessName);
                        
                    } finally {
                        await queryRunner.release(); 
                        
                        const endTime = new Date();
                        const logs = this.logsAccumulator.getAndClearLogs(correlationId); 
                        
                        await this.saveFinalRpaLog(
                            correlationId, startTime, endTime, executedBy, jobProcessName, logs
                        );
                    }
    
                } else {
                    this.logger.log(`[Scheduler Run] Job ${job.id} (${job.country}) no aplica en este momento según CRON: ${job.cronExpression}.`);
                }
            }
        } catch (dbError) {
            const errorMessage = dbError instanceof Error ? dbError.stack : String(dbError);
            this.logger.error('FATAL: Error al acceder a la base de datos. Revise la conexión o el esquema.', errorMessage);
        }
    }
    
    // ... (El resto de los métodos se mantienen igual)
    private shouldRunCron(cronExpression: string, now: Date): boolean {
        try {
            const interval = CronExpressionParser.parse(cronExpression);
            const prev = interval.prev().toDate();
            const diff = now.getTime() - prev.getTime();
            this.logger.debug(`[CRON Check] Job: Diferencia: ${diff}ms, Tolerancia: ${this.toleranceMs}ms`);
            return diff < this.toleranceMs;
        } catch (err) {
            this.logger.error(`[CRON Check] Cron inválido: ${cronExpression}`, err);
            return false;
        }
    }

    private async saveFinalRpaLog(correlationId: string, startTime: Date, endTime: Date, executedBy: string, processName: string, logs: any[]) {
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
    
    private determineFinalStatus(logs: any[]): string {
        if (logs.some(log => log.level && log.level >= 50)) {
            return 'FAILED';
        }
        return 'SUCCESS';
    }

    private getLevelName(level: number): string {
        const levelMap: Record<number, string> = {
            10: 'TRACE', 20: 'DEBUG', 30: 'INFO',
            40: 'WARN', 50: 'ERROR', 60: 'FATAL'
        };
        return levelMap[level] || 'INFO';
    }
}