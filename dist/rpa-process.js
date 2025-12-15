"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.runRPA = runRPA;
// src/rpa-process.ts
const logger_js_1 = require("./logger.js");
const crypto_1 = require("crypto");
// --- Funciones del proceso RPA ---
// Recibe un logger tipado (Logger)
async function connectSFTP(log) {
    log.info({ host: 'sftp.ejemplo.com', user: 'rpa_user' }, 'Intentando conexión SFTP...');
    await new Promise(resolve => setTimeout(resolve, 500)); // Simulación
    log.info('Conexión SFTP establecida exitosamente.');
}
async function listAndMoveFiles(log) {
    log.info({ path: '/remote/input' }, 'Listando archivos para procesar...');
    const filesToMove = 5;
    await new Promise(resolve => setTimeout(resolve, 800)); // Simulación
    // Simulación de un error ocasional (20% de probabilidad)
    if (Math.random() < 0.2) {
        // Registrar el error con nivel ERROR
        log.error({ error: 'Permiso denegado', step: 'FILE_MOVE' }, "Fallo crítico en permisos.");
        throw new Error("Permiso denegado al mover archivo crítico.");
    }
    log.info({ filesCount: filesToMove }, 'Movimiento de archivos completado.');
    return filesToMove;
}
// --- Función Principal del Proceso ---
async function runRPA() {
    // 1. Generar el ID único de correlación al inicio
    const correlationId = (0, crypto_1.randomUUID)();
    // 2. Crear un Child Logger: TODOS los logs tendrán estos campos
    const rpaLogger = logger_js_1.logger.child({
        correlationId: correlationId,
        processName: 'SFTP_Reporting_RPA'
    });
    rpaLogger.info('⚙️ Proceso RPA iniciado.');
    try {
        // Uso de Child Loggers anidados para pasos específicos
        await connectSFTP(rpaLogger.child({ step: 'SFTP_CONNECT' }));
        const totalFiles = await listAndMoveFiles(rpaLogger.child({ step: 'FILE_MOVE' }));
        rpaLogger.info({ filesProcessed: totalFiles }, '✅ Proceso RPA finalizado exitosamente.');
    }
    catch (error) {
        // 3. Registrar el error con todos los detalles
        rpaLogger.error({
            errorType: error.name,
            message: error.message,
            stack: error.stack
        }, '❌ ERROR FATAL detectado. Finalizando proceso por excepción.');
    }
    finally {
        // 💡 SOLUCIÓN DE FLUSH: Forzamos la escritura del buffer del archivo
        logger_js_1.stream.flush();
        // Pequeño tiempo de espera para asegurar que el I/O se complete antes de salir
        await new Promise(resolve => setTimeout(resolve, 50));
    }
}
runRPA();
//# sourceMappingURL=rpa-process.js.map