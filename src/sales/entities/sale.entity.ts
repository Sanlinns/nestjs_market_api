// src/sales/entities/sale.entity.ts
import { Entity, PrimaryGeneratedColumn, Column, OneToMany, CreateDateColumn } from 'typeorm';
import { SaleItem } from './sale-item.entity';


@Entity('sales')
export class Sale {
  @PrimaryGeneratedColumn('uuid') id: string;
  @CreateDateColumn() soldAt: Date;
  @Column('decimal', { precision: 12, scale: 2 }) total: number;
  @Column({ nullable: true }) customerId?: string;

  @OneToMany(() => SaleItem, (i) => i.sale, { cascade: true })
  items: SaleItem[];
}

// Remove this entire block from sale.entity.ts. The SaleItem entity should only be declared in sale-item.entity.ts.
