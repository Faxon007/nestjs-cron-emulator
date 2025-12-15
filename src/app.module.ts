// src/app.module.ts

import { Module } from '@nestjs/common';
import { APP_INTERCEPTOR } from '@nestjs/core';
import { TypeOrmModule } from '@nestjs/typeorm';

import { ConfigService } from './config/config.service';
import { Execution } from './executions/executions.entity'; 
import { ConfigModule } from './config/config.module';
import { SchedulerService } from './jobs/scheduler.service';
import { ExecutionLog } from './scheduler/execution-log.entity'; 
import { RpaLogEntity } from './services/rpalogs/rpa-log.entity';
import { CryptoUtil } from './utils/crypto.util';

// IMPORTS DEL SISTEMA DE LOGS
import { RpaLogsModule } from './services/rpalogs/rpa-logs.module'; 
import { RpaLogInterceptor } from './common/interceptors/rpa-log.interceptor'; 
import { CustomLogger } from './common/logger/custom-logger.service'; 
import { LoggerModule } from './common/logger/logger.module'; 
import { LogsAccumulatorService } from './common/logs-accumulator/logs-accumulator.service'; 


@Module({
  imports: [
    ConfigModule,
    
    // Configuración TypeORM (Asíncrona)
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => {
        const username = CryptoUtil.decrypt(configService.get('database').username);
        const password = CryptoUtil.decrypt(configService.get('database').password);
        return {
          type: 'oracle',
          host: configService.get('database').host,
          port: configService.get('database').port,
          username, 
          password,
          sid: configService.get('database').sid,
          schema: configService.get('database').schema,
          entities: [Execution, ExecutionLog,RpaLogEntity], 
          synchronize: false,
        };
      },
    }),

    // Requerido para inyectar los repositorios en SchedulerService
    TypeOrmModule.forFeature([Execution, ExecutionLog,RpaLogEntity],),
    
    LoggerModule, 
    RpaLogsModule,
  ],
  providers: [
    // Se mantienen los proveedores de logging para asegurar la visibilidad
    LogsAccumulatorService, 
    SchedulerService, 
    CustomLogger, 
    {
      provide: APP_INTERCEPTOR,
      useClass: RpaLogInterceptor,
    },
  ],
})
export class AppModule {}