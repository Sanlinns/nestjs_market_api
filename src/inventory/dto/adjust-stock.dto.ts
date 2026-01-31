// src/inventory/dto/adjust-stock.dto.ts
import { IsUUID, IsInt } from 'class-validator';
export class AdjustStockDto {
  @IsUUID() productId: string;
  @IsInt() delta: number; // +in / -out
}
