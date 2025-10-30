import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Execution } from './executions.entity';
import { ExecutionLog } from '../scheduler/execution-log.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Execution, ExecutionLog])],
  exports: [TypeOrmModule],
})
export class ExecutionsModule {}