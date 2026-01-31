import { IsInt, IsOptional, IsString } from 'class-validator';

export class StockAdjustDto {
  @IsInt()
  qty: number; // final stock number (absolute)

  @IsOptional()
  @IsString()
  note?: string;
}
