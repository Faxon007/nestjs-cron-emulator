// src/common/logger/custom-logger.service.ts

import { Injectable, LoggerService, Logger } from '@nestjs/common';
// 🛑 Eliminamos Scope y REQUEST para que sea un Singleton
import { LogsAccumulatorService } from '../logs-accumulator/logs-accumulator.service';
import * as pino from 'pino';

type PinoLevel = 'trace' | 'debug' | 'info' | 'warn' | 'error' | 'fatal';

// CLAVE: Se fuerza el uso de pino-pretty síncrono para asegurar la salida en la terminal.
const baseLogger = pino.pino({
    level: process.env.NODE_ENV === 'production' ? 'info' : 'debug',
    
    transport: {
        target: 'pino-pretty', 
        options: {
            singleLine: true,
            colorize: true,
            translateTime: 'SYS:yyyy-mm-dd HH:MM:ss.l',
            ignore: 'pid,hostname', 
        },
    },
});

// 🔑 CLAVE: Decorador @Injectable() sin especificación de scope. Ahora es Singleton.
@Injectable() 
export class CustomLogger implements LoggerService {
    
    // Usamos el logger nativo para logs internos del CustomLogger si es necesario
    private readonly nestLogger = new Logger(CustomLogger.name);
    // Valor por defecto para contextos que no son HTTP
    private correlationId: string = 'NO_CORRELATION'; 

    constructor(
        private readonly logsAccumulator: LogsAccumulatorService,
        // 🛑 Eliminamos la inyección: @Inject(REQUEST) private readonly request: any,
    ) {
        this.nestLogger.log('CustomLogger instanciado como Singleton.');
    }

    private getLevelNumber(level: PinoLevel): number {
        const map: Record<PinoLevel, number> = {
            trace: 10, debug: 20, info: 30,
            warn: 40, error: 50, fatal: 60
        };
        return map[level] || 30;
    }

    private logWithContext(level: PinoLevel, message: any, context?: string, trace?: string): void {
        
        let currentCorrelationId: string = this.correlationId; 
        const messageString = typeof message === 'string' ? message : JSON.stringify(message);

        // 1. Intentar obtener el ID del mensaje (Background Jobs - Método usado por SchedulerService)
        const match = messageString.match(/^\[([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})\]/i);
        if (match) {
            currentCorrelationId = match[1];
        } else {
            // Si el mensaje es simple y no tiene ID, usamos el valor por defecto
        }
        
        const timestamp = new Date().toISOString();
        
        const logEntry = {
            level: this.getLevelNumber(level),
            levelName: level.toUpperCase(),
            time: timestamp,
            msg: messageString,
            context: context || 'Application',
            correlationId: currentCorrelationId,
        };

        // Acumular el log en el servicio
        this.logsAccumulator.addLog(logEntry);

        // Usar la función de nivel dinámicamente con .call() para asegurar el contexto de Pino.
        const loggerFunction = baseLogger[level] as pino.LogFn;
        
        if (typeof loggerFunction === 'function') {
            // Pasamos el objeto de log para que el transporte lo maneje.
             loggerFunction.call(baseLogger, logEntry, logEntry.msg);
        }
    }

    log(message: any, context?: string) {
        this.logWithContext('info', message, context);
    }

    error(message: any, trace?: string, context?: string) {
        this.logWithContext('error', message, context, trace);
    }

    warn(message: any, context?: string) {
        this.logWithContext('warn', message, context);
    }

    debug(message: any, context?: string) {
        this.logWithContext('debug', message, context);
    }
}