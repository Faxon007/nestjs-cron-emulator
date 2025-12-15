// src/common/logs-accumulator/logs-accumulator.service.ts

import { Injectable } from '@nestjs/common';

/**
 * Almacena logs temporalmente por Correlation ID.
 * Estructura: Map<correlationId, LogEntry[]>
 */
@Injectable()
export class LogsAccumulatorService {
  private logsStore = new Map<string, any[]>();

  /**
   * Añade un objeto de log a un array específico por su Correlation ID.
   * @param logEntry El objeto de log (incluye level, time, correlationId, msg, etc.).
   */
  public addLog(logEntry: any): void {
    const correlationId = logEntry.correlationId || 'UNKNOWN';

    if (!this.logsStore.has(correlationId)) {
      this.logsStore.set(correlationId, []);
    }
    
    // Aseguramos que solo guardamos las propiedades relevantes
    const relevantLog = { ...logEntry }; 
    delete relevantLog.pid; // Generalmente innecesario

    this.logsStore.get(correlationId)?.push(relevantLog);
  }

  /**
   * Recupera todos los logs para un Correlation ID dado y los elimina del almacenamiento.
   * @param correlationId El ID de la ejecución.
   * @returns Array de objetos de log.
   */
  public getAndClearLogs(correlationId: string): any[] {
    const logs = this.logsStore.get(correlationId) || [];
    this.logsStore.delete(correlationId);
    return logs;
  }
}