import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn } from 'typeorm';

@Entity({ name: 'stock_movements' })
export class StockMovement {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid' })
  product_id: string;

  @Column({ type: 'varchar', length: 16 })
  type: 'IN' | 'OUT' | 'ADJUST';

  @Column({ type: 'int' })
  qty: number;

  @Column({ type: 'int' })
  before_qty: number;

  @Column({ type: 'int' })
  after_qty: number;

  @Column({ type: 'varchar', length: 255, nullable: true })
  note?: string | null;

  @Column({ type: 'varchar', length: 120, nullable: true })
  user_name?: string | null;

  @CreateDateColumn()
  created_at: Date;
}
