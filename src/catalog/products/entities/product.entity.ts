// src/catalog/products/entities/product.entity.ts
import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
} from 'typeorm';

@Entity('products')
export class Product {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ unique: true })
  sku: string;

  @Column()
  product_name: string;

  @Column('decimal', { precision: 12, scale: 2 })
  product_price: number;

  @Column({ nullable: true })
  barcode?: string;

  // ✅ category ကို အခု string column လို့ သတ်မှတ်မယ်
  @Column({ nullable: true })
  category?: string;

  @Column('decimal', { precision: 12, scale: 2, default: 0 })
  product_quantity_amount: number;

  @Column({ nullable: true })
  product_image?: string;

  @Column('decimal', { precision: 12, scale: 2, default: 0 })
  product_discount: number;

  @Column({ type: 'text', nullable: true })
  note?: string;

  @Column({ nullable: true })
  product_type?: string;

  // Additional fields from base code
  @Column('decimal', { precision: 12, scale: 2, default: 0 })
  cost: number;

  @Column({ default: true })
  isActive: boolean;
}
