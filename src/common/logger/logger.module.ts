import { Module, Scope, Provider } from '@nestjs/common';
import { CustomLogger } from './custom-logger.service';
import { LogsAccumulatorModule } from '../logs-accumulator/logs-accumulator.module'; // <<-- ¡Ahora existe!
import { REQUEST } from '@nestjs/core';

const requestProvider: Provider = {
    provide: 'REQUEST',
    useFactory: (req) => req,
    scope: Scope.REQUEST,
};

@Module({
  // 💡 Importamos el módulo que contiene y exporta LogsAccumulatorService
  imports: [LogsAccumulatorModule], 
  providers: [CustomLogger, requestProvider],
  exports: [CustomLogger,LogsAccumulatorModule], 
})
export class LoggerModule {}