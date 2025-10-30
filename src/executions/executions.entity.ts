import { Column, Entity, PrimaryGeneratedColumn } from "typeorm";

@Entity({ name: 'executions' })
export class Execution {
  @PrimaryGeneratedColumn()
  id!: number;          // "!" indica que será inicializado por TypeORM

  @Column({ length: 50 })
  country!: string;

  @Column({ type: 'clob', default: '{}' })
  execRobots!: string;

  @Column({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  startDate!: Date;

  @Column({ length: 100, nullable: true })
  cronExpression?: string;

  @Column({ length: 50, nullable: true })
  frequency?: string;

  @Column({ type: 'number', nullable: true })
  weekDay?: number;

  @Column({ length: 50 })
  status!: string;

  @Column({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  createdAt!: Date;

  @Column({ type: 'timestamp', nullable: true })
  updatedAt?: Date;

  @Column({ type: 'timestamp', nullable: true })
  deletedAt?: Date;
}
