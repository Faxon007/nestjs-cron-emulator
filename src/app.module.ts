// src/app.module.ts
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { ConfigService } from './config/config.service';
import { Execution } from './executions/executions.entity';
import { ConfigModule } from './config/config.module';
import { SchedulerService } from './jobs/scheduler.service';
import { ExecutionLog } from './scheduler/execution-log.entity';
import { CryptoUtil } from './utils/crypto.util';

@Module({
  imports: [
    ConfigModule, // 👈 ConfigService disponible para inyección
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => {
        // Desencriptar host, user y password
        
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
          entities: [Execution, ExecutionLog],
          synchronize: false,
        };
      },
    }),

    TypeOrmModule.forFeature([Execution, ExecutionLog]),
  ],
  providers: [SchedulerService],
})
export class AppModule {}
