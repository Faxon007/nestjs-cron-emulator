import { Injectable, NestInterceptor, ExecutionContext, CallHandler } from '@nestjs/common';
import { Observable } from 'rxjs';
import { finalize } from 'rxjs/operators';
import { v4 } from 'uuid'; 
import { LogsAccumulatorService } from '../logs-accumulator/logs-accumulator.service';
import { RpaLogsService } from '../../services/rpalogs/rpa-logs.service';


@Injectable()
export class RpaLogInterceptor implements NestInterceptor {
  
  // 💡 Inyección del nuevo servicio
  constructor(
    private readonly logsAccumulator: LogsAccumulatorService,
    private readonly rpaLogsService: RpaLogsService, // <<-- Inyectado
  ) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const correlationId = v4(); 
    const startTime = new Date();
    const request = context.switchToHttp().getRequest();
    
    // Adjuntar Correlation ID a la request
    request.correlationId = correlationId;

    return next.handle().pipe(
      finalize(async () => {
        const endTime = new Date();
        const logs = this.logsAccumulator.getAndClearLogs(correlationId);
        
        const processName = request.route?.path || 'API_EXECUTION'; 
        const executedBy = this.extractUser(request);
        const finalStatus = this.determineFinalStatus(logs); 

        const logEntry = this.buildLogEntry(
          correlationId,
          startTime,
          endTime,
          executedBy,
          finalStatus,
          processName,
          logs
        );

        // 💡 LLAMADA AL NUEVO SERVICIO PARA GUARDAR EN ORACLE
        try {
            await this.rpaLogsService.saveRpaLog(logEntry);
        } catch (error) {
            // Manejo de errores de la BBDD
            console.error(`Fallo crítico al guardar log ${correlationId} en DB:`, error);
        }
      }),
    );
  }

  // ... (Los métodos determineFinalStatus, extractUser, buildLogEntry, y getLevelName se mantienen iguales) ...
  
  private determineFinalStatus(logs: any[]): string {
      if (logs.some(log => log.level && log.level >= 50)) {
          return 'FAILED';
      }
      return 'SUCCESS';
  }

  private extractUser(request: any): string {
      return request.user?.username || 'System'; 
  }

  private buildLogEntry(
    correlationId: string,
    startTime: Date,
    endTime: Date,
    executedBy: string,
    finalStatus: string,
    processName: string,
    logs: any[],
  ): any {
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
  
  private getLevelName(level: number): string {
    const levelMap: Record<number, string> = {
      10: 'TRACE', 20: 'DEBUG', 30: 'INFO',
      40: 'WARN', 50: 'ERROR', 60: 'FATAL'
    };
    return levelMap[level] || 'INFO';
  }
}