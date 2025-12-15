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
var RpaProcessService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.RpaProcessService = void 0;
const common_1 = require("@nestjs/common");
const custom_logger_service_1 = require("../common/logger/custom-logger.service"); // Asegúrate de la ruta correcta
let RpaProcessService = RpaProcessService_1 = class RpaProcessService {
    // 💡 Inyectamos el CustomLogger para simular la generación de logs de la ejecución
    constructor(customLogger) {
        this.customLogger = customLogger;
        // Usaremos un logger nativo de NestJS solo para mensajes de inicialización
        this.nestLogger = new common_1.Logger(RpaProcessService_1.name);
    }
    /**
     * Simula una ejecución completa de un proceso RPA con varios niveles de logs.
     * @param processName Nombre del proceso a simular.
     */
    async simulateExecution(processName, userId) {
        this.nestLogger.log(`Iniciando simulación de logs para: ${processName}`);
        // El nombre de la clase para el campo 'context' del log
        const context = RpaProcessService_1.name;
        try {
            // 1. Log de inicio (INFO)
            this.customLogger.log(`[INICIO] Ejecución de ${processName} solicitada por ${userId}.`, context);
            // 2. Pasos Intermedios (INFO y DEBUG)
            this.customLogger.debug('Configurando variables de entorno.', context);
            this.customLogger.warn('Advertencia: El tiempo de espera puede ser alto.', context);
            // Simulación de una tarea
            await new Promise(resolve => setTimeout(resolve, 50));
            this.customLogger.log('Paso 1/3: Descarga de archivos completada.', context);
            await new Promise(resolve => setTimeout(resolve, 50));
            this.customLogger.log('Paso 2/3: Procesamiento de datos intermedio.', context);
            // 3. Simulación de un error (Descomentar para probar el estado FAILED)
            // if (Math.random() < 0.3) {
            //     throw new Error("Error de conexión con el servidor de archivos.");
            // }
            // 4. Log de finalización (INFO)
            this.customLogger.log('[FIN] El proceso ha finalizado con éxito.', context);
            return 'SUCCESS';
        }
        catch (error) {
            // 5. Registro de error (ERROR)
            this.customLogger.error(`Error crítico en el proceso: ${error}`, error.stack, context);
            return 'FAILED';
        }
    }
};
exports.RpaProcessService = RpaProcessService;
exports.RpaProcessService = RpaProcessService = RpaProcessService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [custom_logger_service_1.CustomLogger])
], RpaProcessService);
//# sourceMappingURL=rpa-process.service.js.map