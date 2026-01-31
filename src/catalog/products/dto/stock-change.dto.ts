import { IsInt, IsOptional, IsString, Min } from 'class-validator';

export class StockChangeDto {
  @IsInt()
  @Min(1)
  qty: number;

  @IsOptional()
  @IsString()
  note?: string;
}
