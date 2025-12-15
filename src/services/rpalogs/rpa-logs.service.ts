// src/services/rpalogs/rpa-logs.service.ts

import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Connection } from 'typeorm';

import { RpaLogEntity } from './rpa-log.entity';

interface RpaLogEntry {
  process_name: string;
  correlation_id: string;
  executed_by: string;
  start_timestamp: string;
  end_timestamp: string;
  final_status: string;
  message: string;
  log_level: string;
  context_data: string;
}

@Injectable()
export class RpaLogsService {
  
  constructor(
    private readonly connection: Connection,
    @InjectRepository(RpaLogEntity)
    private rpaLogRepository: Repository<RpaLogEntity>,
  ) {}

  async saveRpaLog(logEntry: RpaLogEntry): Promise<void> {
    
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
      await queryRunner.query(sql, parameters as any);
      await queryRunner.commitTransaction(); 
      
      console.log(`[RpaLogsService] Log guardado exitosamente mediante SQL Puro. ID: ${logEntry.correlation_id}`);
      
    } catch (error) {
      await queryRunner.rollbackTransaction();
      
      console.error(`[RpaLogsService] ERROR CRÍTICO SQL (Oracle) al insertar RPA_LOG_ENTRIES:`, error);
      throw error; 
    } finally {
      await queryRunner.release(); 
    }
  }
}