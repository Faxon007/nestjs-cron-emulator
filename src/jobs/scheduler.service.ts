// src/scheduler/scheduler.service.ts
import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, LessThanOrEqual } from 'typeorm';
import { Execution } from '../executions/executions.entity';
import { ExecutionLog } from '../scheduler/execution-log.entity';
import { CronExpressionParser } from 'cron-parser';

@Injectable()
export class SchedulerService {
  private readonly logger = new Logger(SchedulerService.name);

  // 🔧 Configuración (puede venir del .env)
  private readonly intervalMs = Number(process.env.SCHEDULER_INTERVAL_MS) || 60000; // cada 30s por defecto
  private readonly toleranceMs = Number(process.env.SCHEDULER_TOLERANCE_MS) || 60000; // 60s de margen

  constructor(
    @InjectRepository(Execution)
    private readonly executionRepo: Repository<Execution>,

    @InjectRepository(ExecutionLog)
    private readonly logRepo: Repository<ExecutionLog>,
  ) {
    this.start();
  }

  private start() {
    this.logger.log(
      ` Iniciando Scheduler: intervalo=${this.intervalMs / 1000}s, tolerancia=${this.toleranceMs / 1000}s`,
    );
    setInterval(() => this.runJobs(), this.intervalMs);
  }

  private async runJobs() {
    const now = new Date();
    const jobs = await this.executionRepo.find({
      where: { status: 'ACTIVO', startDate: LessThanOrEqual(now) },
    });

    this.logger.log(`Jobs activos encontrados: ${jobs.length}`);

    for (const job of jobs) {
      if (this.shouldRunCron(job.cronExpression!, now)) {
        this.logger.log(`🟢 Ejecutando job ${job.id} (${job.country})`);

        await this.logRepo.save({
          EXECUTION_ID: job.id,
          EXECUTED_AT: now,
          DETAILS: `Job ejecutado a las ${now.toISOString()}`,
        });
      } else {
        this.logger.log(`Job ${job.id} (${job.country}) no aplica en este momento`);
      }
    }
  }

  private shouldRunCron(cronExpression: string, now: Date): boolean {
    try {
      const interval = CronExpressionParser.parse(cronExpression);
      const prev = interval.prev().toDate();
      const diff = now.getTime() - prev.getTime();

      this.logger.debug(`Diferencia: ${diff}ms`);
      return diff < this.toleranceMs;
    } catch (err) {
      this.logger.error(`Cron inválido: ${cronExpression}`, err);
      return false;
    }
  }
}
