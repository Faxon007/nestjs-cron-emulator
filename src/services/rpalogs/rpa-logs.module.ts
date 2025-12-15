// src/services/rpalogs/rpa-logs.module.ts

import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { RpaLogsService } from './rpa-logs.service';
import { RpaLogEntity } from './rpa-log.entity'; // Importa la entidad

@Module({
  imports: [
    // Hacemos visible el repositorio de RpaLogEntity en este módulo
    TypeOrmModule.forFeature([RpaLogEntity]),
  ],
  providers: [RpaLogsService],
  exports: [RpaLogsService],
})
export class RpaLogsModule {}