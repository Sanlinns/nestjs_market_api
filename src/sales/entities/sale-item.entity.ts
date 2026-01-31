import { Entity, PrimaryGeneratedColumn, ManyToOne, Column, JoinColumn } from 'typeorm';
import { Sale } from './sale.entity';
import { Product } from '../../catalog/products/entities/product.entity';

@Entity('sale_items')
export class SaleItem {
  @PrimaryGeneratedColumn('uuid') id: string;

  @ManyToOne(() => Sale, (s) => s.items, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'saleId' })
  sale: Sale;
  @Column() saleId: string;

  @ManyToOne(() => Product)
  @JoinColumn({ name: 'productId' })
  product: Product;
  @Column() productId: string;

  @Column('int') qty: number;
  @Column('decimal', { precision: 12, scale: 2 }) price: number; // unit price at time of sale
  @Column('decimal', { precision: 12, scale: 2 }) lineTotal: number;
}