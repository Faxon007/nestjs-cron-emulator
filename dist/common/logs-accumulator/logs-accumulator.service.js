"use strict";
// src/common/logs-accumulator/logs-accumulator.service.ts
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.LogsAccumulatorService = void 0;
const common_1 = require("@nestjs/common");
/**
 * Almacena logs temporalmente por Correlation ID.
 * Estructura: Map<correlationId, LogEntry[]>
 */
let LogsAccumulatorService = class LogsAccumulatorService {
    constructor() {
        this.logsStore = new Map();
    }
    /**
     * Añade un objeto de log a un array específico por su Correlation ID.
     * @param logEntry El objeto de log (incluye level, time, correlationId, msg, etc.).
     */
    addLog(logEntry) {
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
    getAndClearLogs(correlationId) {
        const logs = this.logsStore.get(correlationId) || [];
        this.logsStore.delete(correlationId);
        return logs;
    }
};
exports.LogsAccumulatorService = LogsAccumulatorService;
exports.LogsAccumulatorService = LogsAccumulatorService = __decorate([
    (0, common_1.Injectable)()
], LogsAccumulatorService);
//# sourceMappingURL=logs-accumulator.service.js.map