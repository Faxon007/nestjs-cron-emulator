
// Debe ser JS simple porque Pino Transport requiere que sea un script.

const split = require('split2');

module.exports = (options) => {
    // 💡 Aquí inyectamos el servicio de NestJS/el contenedor de logs.
    // En un entorno de NestJS real, se debe configurar el CustomLogger
    // para inyectar este servicio. Para simplificar, asumiremos que
    // el LogAccumulatorService es accesible (a través del CustomLogger).

    return split(function (line) {
        // Ignorar líneas vacías
        if (!line) {
            return;
        }

        try {
            const log = JSON.parse(line);
            
            // 💡 IMPORTANTE: Reemplaza esta lógica de acceso global 
            // por la inyección de LogsAccumulatorService en tu Logger personalizado.
            // Para fines de demostración, simulamos el envío al acumulador:
            
            if (global.LogsAccumulatorServiceInstance) {
                 global.LogsAccumulatorServiceInstance.addLog(log);
            }

            // Devolver la línea para que vaya al destino original (stdout/archivo) si es necesario.
            return line; 
        } catch (err) {
            // No es un JSON válido, quizás sea un log de error de Pino.
            return line;
        }
    });
}