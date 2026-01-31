import { Column, CreateDateColumn, Entity, Index, ManyToOne, PrimaryGeneratedColumn, UpdateDateColumn } from 'typeorm';
import { User } from '../../auth/entities/user.entity';

export class BreakSpan {
  @Column('bigint') start!: number;          // epoch ms
  @Column('bigint', { nullable: true }) end?: number;
}

@Entity('shifts')
@Index(['employeeId', 'date'])
export class Shift {
  @PrimaryGeneratedColumn('uuid') id!: string;

  @Column({ type: 'varchar' }) employeeId!: string; // e.g. "1001"
  @Column({ type: 'date' }) date!: string;          // YYYY-MM-DD
  @Column('bigint') clockIn!: number;               // epoch ms
  @Column('bigint', { nullable: true }) clockOut?: number;

  @Column('jsonb', { default: [] }) breaks!: BreakSpan[];  // [{start,end?}]
  @Column({ type: 'text', nullable: true }) note?: string;

  // optional: who created this record
  @ManyToOne(() => User, { nullable: true })
  createdBy?: User;

  @CreateDateColumn() createdAt!: Date;
  @UpdateDateColumn() updatedAt!: Date;
}
