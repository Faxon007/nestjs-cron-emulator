import { Column, Entity, PrimaryGeneratedColumn } from "typeorm";

@Entity('EXECUTIONS_LOG')
export class ExecutionLog {
  @PrimaryGeneratedColumn({ name: 'ID' })
  ID: number = 0;

  @Column({ name: 'EXECUTION_ID' })
  EXECUTION_ID: number = 0;

  @Column({ name: 'EXECUTED_AT', type: 'timestamp' })
  EXECUTED_AT: Date = new Date();

  @Column({ name: 'DETAILS', type: 'varchar2', length: 500 })
  DETAILS: string = '';
}
