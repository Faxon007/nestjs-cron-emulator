// src/logger.ts (Modificación: Logger sin destino de archivo)
import pino, { Logger } from 'pino';

// Crea un logger sin destino de archivo/stream
const logger: Logger = pino(
  {
    level: 'debug', // Capturamos todo
    timestamp: () => `,"time":"${new Date().toISOString()}"`,
    base: null, 
  }
);

// Exportamos el logger sin un stream asociado
// La recolección de logs se hará en rpa-process.ts
export { logger };