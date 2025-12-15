import { Module } from '@nestjs/common';
import { LogsAccumulatorService } from './logs-accumulator.service'; // Asegúrate que esta ruta sea correcta

@Module({
  // Solo necesitamos el servicio dentro de 'providers'
  providers: [LogsAccumulatorService],
  
  // 💡 CLAVE: Exportamos el servicio para que otros módulos (como LoggerModule) puedan usarlo
  exports: [LogsAccumulatorService],
})
export class LogsAccumulatorModule {}