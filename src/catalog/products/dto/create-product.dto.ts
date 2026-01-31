import { Type } from 'class-transformer';
import { IsOptional, IsString, IsNumber } from 'class-validator';

export class CreateProductDto {
  @IsString()
  sku: string;

  @IsString()
  product_name: string;

  @Type(()=>Number)
  @IsNumber()
  product_price: number;

  @IsOptional()
  @IsString()
  barcode?: string;

  @IsNumber()
  product_quantity_amount: number;

  @IsOptional()
  @IsString()
  product_image?: string;  // ← uploaded file path stored here

  @IsOptional()
  product_discount?: number;

  @IsOptional()
  @IsString()
  note?: string;

  @IsOptional()
  @IsString()
  product_type?: string;

  @IsOptional()
  @IsString()
  category?: string;
}
