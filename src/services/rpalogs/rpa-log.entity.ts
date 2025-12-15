// src/services/rpalogs/rpa-log.entity.ts

import { Entity, Column, PrimaryColumn } from 'typeorm'; 
// Usamos PrimaryColumn, no PrimaryGeneratedColumn, para reflejar que la secuencia se maneja externamente.

// 🔑 Tabla: Minúsculas (ya confirmada)
@Entity('rpa_log_entries') 
export class RpaLogEntity {
    
    // 🛑 FIX: Usar 'id' en minúsculas y PrimaryColumn (la generación es por SQL)
    @PrimaryColumn({ 
        name: 'id', 
        type: 'number',
    })
    id!: number;

    // 🛑 FIX: Todas las columnas en minúsculas (basado en el último log)
    @Column({ name: 'process_name' })
    process_name!: string;

    @Column({ name: 'correlation_id' })
    correlation_id!: string;

    @Column({ name: 'executed_by' })
    executed_by!: string;
    
    @Column({ name: 'start_timestamp' }) // Asumo que existe en minúsculas
    start_timestamp!: string;

    @Column({ name: 'end_timestamp' }) // Asumo que existe en minúsculas
    end_timestamp!: string;

    @Column({ name: 'final_status' })
    final_status!: string;

    @Column({ name: 'message' })
    message!: string;

    @Column({ name: 'log_level' })
    log_level!: string;

    @Column({ name: 'context_data', type: 'clob' })
    context_data!: string; 
    
}