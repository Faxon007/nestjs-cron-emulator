"use strict";
// src/common/logger/custom-logger.service.ts
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var CustomLogger_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.CustomLogger = void 0;
const common_1 = require("@nestjs/common");
// 🛑 Eliminamos Scope y REQUEST para que sea un Singleton
const logs_accumulator_service_1 = require("../logs-accumulator/logs-accumulator.service");
const pino = __importStar(require("pino"));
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
let CustomLogger = CustomLogger_1 = class CustomLogger {
    constructor(logsAccumulator) {
        this.logsAccumulator = logsAccumulator;
        // Usamos el logger nativo para logs internos del CustomLogger si es necesario
        this.nestLogger = new common_1.Logger(CustomLogger_1.name);
        // Valor por defecto para contextos que no son HTTP
        this.correlationId = 'NO_CORRELATION';
        this.nestLogger.log('CustomLogger instanciado como Singleton.');
    }
    getLevelNumber(level) {
        const map = {
            trace: 10, debug: 20, info: 30,
            warn: 40, error: 50, fatal: 60
        };
        return map[level] || 30;
    }
    logWithContext(level, message, context, trace) {
        let currentCorrelationId = this.correlationId;
        const messageString = typeof message === 'string' ? message : JSON.stringify(message);
        // 1. Intentar obtener el ID del mensaje (Background Jobs - Método usado por SchedulerService)
        const match = messageString.match(/^\[([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})\]/i);
        if (match) {
            currentCorrelationId = match[1];
        }
        else {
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
        const loggerFunction = baseLogger[level];
        if (typeof loggerFunction === 'function') {
            // Pasamos el objeto de log para que el transporte lo maneje.
            loggerFunction.call(baseLogger, logEntry, logEntry.msg);
        }
    }
    log(message, context) {
        this.logWithContext('info', message, context);
    }
    error(message, trace, context) {
        this.logWithContext('error', message, context, trace);
    }
    warn(message, context) {
        this.logWithContext('warn', message, context);
    }
    debug(message, context) {
        this.logWithContext('debug', message, context);
    }
};
exports.CustomLogger = CustomLogger;
exports.CustomLogger = CustomLogger = CustomLogger_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [logs_accumulator_service_1.LogsAccumulatorService])
], CustomLogger);
//# sourceMappingURL=custom-logger.service.js.map