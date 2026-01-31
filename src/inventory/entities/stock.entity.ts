// src/inventory/entities/stock.entity.ts
import { Entity, PrimaryGeneratedColumn, Column, OneToOne, JoinColumn } from 'typeorm';
import { Product } from '../../catalog/products/entities/product.entity';

@Entity('stocks')
export class Stock {
  @PrimaryGeneratedColumn('uuid') id: string;

  @OneToOne(() => Product, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'productId' })
  product: Product;

  @Column() productId: string;
  @Column('int', { default: 0 }) quantity: number;
}
