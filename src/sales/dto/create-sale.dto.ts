// src/sales/dto/create-sale.dto.ts
import { IsArray, IsUUID, IsInt, IsOptional, IsString, IsNumber } from 'class-validator';

class SaleItemInput {
  @IsUUID() productId: string;
  @IsInt() qty: number;
  @IsNumber() price: number; // pass scanned price or fetched price
}
export class CreateSaleDto {
  @IsArray() items: SaleItemInput[];
  @IsOptional() @IsString() customerId?: string;
}
