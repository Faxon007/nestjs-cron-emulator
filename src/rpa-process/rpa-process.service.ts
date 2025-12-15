import { Injectable, Logger } from '@nestjs/common';
import { CustomLogger } from '../common/logger/custom-logger.service'; // Asegúrate de la ruta correcta

@Injectable()
export class RpaProcessService {
    // Usaremos un logger nativo de NestJS solo para mensajes de inicialización
    private readonly nestLogger = new Logger(RpaProcessService.name);
    
    // 💡 Inyectamos el CustomLogger para simular la generación de logs de la ejecución
    constructor(private readonly customLogger: CustomLogger) {}

    /**
     * Simula una ejecución completa de un proceso RPA con varios niveles de logs.
     * @param processName Nombre del proceso a simular.
     */
    async simulateExecution(processName: string, userId: string): Promise<string> {
        this.nestLogger.log(`Iniciando simulación de logs para: ${processName}`);

        // El nombre de la clase para el campo 'context' del log
        const context = RpaProcessService.name; 
        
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
            
        } catch (error) {
            // 5. Registro de error (ERROR)
            this.customLogger.error(`Error crítico en el proceso: ${error}`, (error as Error).stack, context);
            return 'FAILED';
        }
    }
}